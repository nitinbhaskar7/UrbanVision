// app/api/ee-tiles/route.ts
// Next.js App Router API Route
//
// Endpoint:
//   GET /api/ee-tiles?year=2023
//
// Setup:
//   npm install @google/earthengine
//
// Environment Variables (.env.local):
//   GEE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
//   GEE_SERVICE_ACCOUNT_KEY_PATH=./gee-key.json
//
// OR
//
//   GEE_SERVICE_ACCOUNT_KEY_JSON='{"type":"service_account",...}'

import ee from "@google/earthengine";
import path from "path";
import fs from "fs";
import { NextRequest, NextResponse } from "next/server";

// ─────────────────────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────────────────────

const SERVICE_ACCOUNT_EMAIL = process.env.GEE_SERVICE_ACCOUNT_EMAIL;
const SERVICE_ACCOUNT_KEY_PATH = process.env.GEE_SERVICE_ACCOUNT_KEY_PATH;
const SERVICE_ACCOUNT_KEY_JSON = process.env.GEE_SERVICE_ACCOUNT_KEY_JSON;

// Cache generated tile URLs in memory
const tileUrlCache: Record<number, string> = {};

let eeInitialized = false;

// ─────────────────────────────────────────────────────────────────────────────
// Initialize Earth Engine
// ─────────────────────────────────────────────────────────────────────────────

async function initializeEE() {
  if (eeInitialized) return;

  if (!SERVICE_ACCOUNT_EMAIL) {
    throw new Error("Missing GEE_SERVICE_ACCOUNT_EMAIL");
  }

  let privateKey: any;

  if (SERVICE_ACCOUNT_KEY_JSON) {
    privateKey = JSON.parse(SERVICE_ACCOUNT_KEY_JSON);
  } else if (SERVICE_ACCOUNT_KEY_PATH) {
    const keyPath = path.isAbsolute(SERVICE_ACCOUNT_KEY_PATH)
      ? SERVICE_ACCOUNT_KEY_PATH
      : path.join(process.cwd(), SERVICE_ACCOUNT_KEY_PATH);

    privateKey = JSON.parse(fs.readFileSync(keyPath, "utf8"));
  } else {
    throw new Error(
      "Missing GEE credentials. Set GEE_SERVICE_ACCOUNT_KEY_JSON or GEE_SERVICE_ACCOUNT_KEY_PATH."
    );
  }

  await new Promise<void>((resolve, reject) => {
    ee.data.authenticateViaPrivateKey(
      {
        client_email: SERVICE_ACCOUNT_EMAIL,
        private_key: privateKey.private_key,
      },
      () => {
        ee.initialize(null, null, resolve, reject);
      },
      reject
    );
  });

  eeInitialized = true;
}

// ─────────────────────────────────────────────────────────────────────────────
// Sentinel-2 Cloud Mask
// ─────────────────────────────────────────────────────────────────────────────

function maskS2Clouds(image: ee.Image) {
  const qa = image.select("QA60");

  const cloudBitMask = 1 << 10;
  const cirrusBitMask = 1 << 11;

  const mask = qa
    .bitwiseAnd(cloudBitMask)
    .eq(0)
    .and(qa.bitwiseAnd(cirrusBitMask).eq(0));

  return image
    .updateMask(mask)
    .select(["B2", "B3", "B4", "B8", "B11", "B12"])
    .copyProperties(image, [
      "system:time_start",
      "CLOUDY_PIXEL_PERCENTAGE",
    ]);
}

// ─────────────────────────────────────────────────────────────────────────────
// Landsat Cloud Mask
// ─────────────────────────────────────────────────────────────────────────────

function maskLandsatClouds(image: ee.Image) {
  const qaMask = image
    .select("QA_PIXEL")
    .bitwiseAnd(parseInt("11111", 2))
    .eq(0);

  const saturationMask = image.select("QA_RADSAT").eq(0);

  return image.updateMask(qaMask).updateMask(saturationMask);
}

// ─────────────────────────────────────────────────────────────────────────────
// Build Composite
// ─────────────────────────────────────────────────────────────────────────────

function buildComposite(year: number) {
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;

  const useSentinel = year >= 2017;

  if (useSentinel) {
    const s2 = ee
      .ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
      .filterDate(start, end)
      .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 10))
      .map(maskS2Clouds)
      .sort("CLOUDY_PIXEL_PERCENTAGE");

    const composite = s2
      .reduce(ee.Reducer.percentile([20]))
      .rename(["B2", "B3", "B4", "B8", "B11", "B12"]);

    return composite.visualize({
      bands: ["B4", "B3", "B2"],
      min: 0,
      max: 2500,
      gamma: 1.3,
    });
  }

  let collection: ee.ImageCollection;

  if (year >= 2013) {
    collection = ee
      .ImageCollection("LANDSAT/LC08/C02/T1_L2")
      .filterDate(start, end)
      .filter(ee.Filter.lt("CLOUD_COVER", 10))
      .map(maskLandsatClouds);
  } else if (year >= 1999) {
    collection = ee
      .ImageCollection("LANDSAT/LE07/C02/T1_L2")
      .filterDate(start, end)
      .filter(ee.Filter.lt("CLOUD_COVER", 10))
      .map(maskLandsatClouds);
  } else {
    collection = ee
      .ImageCollection("LANDSAT/LT05/C02/T1_L2")
      .filterDate(start, end)
      .filter(ee.Filter.lt("CLOUD_COVER", 10))
      .map(maskLandsatClouds);
  }

  const composite = collection.median();

  return composite.visualize({
    bands: ["SR_B4", "SR_B3", "SR_B2"],
    min: 7000,
    max: 30000,
    gamma: 1.4,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// GET Handler
// ─────────────────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const year = Number(searchParams.get("year"));

    const currentYear = new Date().getFullYear();

    if (!year || year < 1984 || year > currentYear) {
      return NextResponse.json(
        {
          error: `Invalid year. Must be between 1984 and ${currentYear}.`,
        },
        { status: 400 }
      );
    }

    // Return cached URL if already generated
    if (tileUrlCache[year]) {
      return NextResponse.json({
        tileUrl: tileUrlCache[year],
        cached: true,
      });
    }

    await initializeEE();

    const composite = buildComposite(year);

    const mapInfo = await new Promise<any>((resolve, reject) => {
      composite.getMap({}, (mapId: any, error: any) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(mapId);
      });
    });

    tileUrlCache[year] = mapInfo.urlFormat;

    return NextResponse.json({
      tileUrl: mapInfo.urlFormat,
      cached: false,
    });
  } catch (err: any) {
    console.error("[ee-tiles] Error:", err);

    return NextResponse.json(
      {
        error: err.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}
