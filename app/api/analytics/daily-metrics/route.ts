import { NextResponse } from "next/server"
import { generateDailyMetrics } from "@/lib/mock-data"

// GET /api/analytics/daily-metrics?days=30
// Returns daily metrics for charts
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const days = Number.parseInt(searchParams.get("days") || "30", 10)

    // In production, query mv_daily_metrics:
    // SELECT * FROM mv_daily_metrics
    // WHERE date >= NOW() - INTERVAL '${days} days'
    // ORDER BY date ASC

    const metrics = generateDailyMetrics(days)

    return NextResponse.json({
      success: true,
      data: metrics,
      count: metrics.length,
      period_days: days,
    })
  } catch (error) {
    console.error("Error fetching daily metrics:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch daily metrics" }, { status: 500 })
  }
}
