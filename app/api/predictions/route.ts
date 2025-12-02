import { NextResponse } from "next/server"
import { generatePredictions } from "@/lib/mock-data"

// GET /api/predictions
// Returns settlement probability predictions
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "24", 10)
    const riskFilter = searchParams.get("risk") // 'low', 'medium', 'high', or null for all

    // In production, this would:
    // 1. Query applications with their features
    // 2. Run through the ML model (XGBoost/LogisticRegression)
    // 3. Return predictions with feature importance

    let predictions = generatePredictions(limit)

    if (riskFilter && ["low", "medium", "high"].includes(riskFilter)) {
      predictions = predictions.filter((p) => p.riskSegment === riskFilter)
    }

    const riskDistribution = {
      low: predictions.filter((p) => p.riskSegment === "low").length,
      medium: predictions.filter((p) => p.riskSegment === "medium").length,
      high: predictions.filter((p) => p.riskSegment === "high").length,
    }

    return NextResponse.json({
      success: true,
      data: predictions,
      count: predictions.length,
      risk_distribution: riskDistribution,
      avg_probability: Math.round(predictions.reduce((sum, p) => sum + p.probability, 0) / predictions.length),
    })
  } catch (error) {
    console.error("Error fetching predictions:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch predictions" }, { status: 500 })
  }
}

// POST /api/predictions
// Generate prediction for a specific application
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { applicationId, features } = body

    if (!applicationId) {
      return NextResponse.json({ success: false, error: "applicationId is required" }, { status: 400 })
    }

    // In production, this would:
    // 1. Validate the application exists
    // 2. Extract features from the application data
    // 3. Run the ML model
    // 4. Store the prediction
    // 5. Return the result

    const prediction = generatePredictions(1)[0]
    prediction.applicationId = applicationId

    return NextResponse.json({
      success: true,
      data: prediction,
      model_version: "1.0.0",
      generated_at: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error generating prediction:", error)
    return NextResponse.json({ success: false, error: "Failed to generate prediction" }, { status: 500 })
  }
}
