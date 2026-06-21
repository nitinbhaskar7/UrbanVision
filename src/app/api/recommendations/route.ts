import { NextResponse } from "next/server"

type RecommendationRequest = {
  score?: number
  classification?: string
  setting?: string
  classPercentages?: Record<string, number>
}

type Recommendation = {
  title: string
  reason: string
  action: string
  impact: string
}

type RecommendationResponse = {
  title: string
  summary: string
  priority: string[]
  next_steps: Recommendation[]
  risk_notes: string[]
}

const recommendationSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "title",
    "summary",
    "priority",
    "next_steps",
    "risk_notes",
  ],
  properties: {
    title: { type: "string" },
    summary: { type: "string" },
    priority: {
      type: "array",
      items: { type: "string" },
    },
    next_steps: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "reason", "action", "impact"],
        properties: {
          title: { type: "string" },
          reason: { type: "string" },
          action: { type: "string" },
          impact: { type: "string" },
        },
      },
    },
    risk_notes: {
      type: "array",
      items: { type: "string" },
    },
  },
}

const parseRecommendation = (data: any): RecommendationResponse => {
  const outputText =
    data.output_text ??
    data.output
      ?.flatMap((item: any) => item.content ?? [])
      ?.find((content: any) => content.type === "output_text")
      ?.text

  if (!outputText) {
    throw new Error("The LLM response did not include text output.")
  }

  return JSON.parse(outputText)
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Missing OPENAI_API_KEY. Add it to .env.local to enable LLM recommendations.",
      },
      { status: 503 }
    )
  }

  const body = (await request.json()) as RecommendationRequest
  const score = Number(body.score ?? 0)
  const classification = body.classification || "Unknown"
  const setting = body.setting || "Urban"
  const classPercentages = body.classPercentages ?? {}
  const model = process.env.OPENAI_MODEL || "gpt-4.1"

  const prompt = {
    score,
    classification,
    setting,
    classPercentages,
  }

  try {
    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          instructions:
            "You are an urban sustainability advisor. Recommend specific, practical next steps based only on the supplied satellite-analysis score, classification, land-cover percentages, and whether the area is urban or non-urban. Return 2-4 priorities, 3-5 next steps, and 1-3 risk notes. Be concise, action-oriented, and avoid claiming field certainty beyond the provided data.",
          input: `Create recommendations for this analysis JSON:\n${JSON.stringify(
            prompt,
            null,
            2
          )}`,
          text: {
            format: {
              type: "json_schema",
              name: "sustainability_recommendations",
              strict: true,
              schema: recommendationSchema,
            },
          },
          max_output_tokens: 900,
        }),
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(errorText || "OpenAI request failed.")
    }

    const data = await response.json()
    const recommendation = parseRecommendation(data)

    return NextResponse.json(recommendation)
  } catch (error) {
    console.error("Recommendation generation failed", error)

    return NextResponse.json(
      {
        error:
          "Unable to generate LLM recommendations right now. Please try again after checking the API key and model.",
      },
      { status: 500 }
    )
  }
}
