import { NextResponse } from "next/server"
import { generateKPIs } from "@/lib/mock-data"

// GET /api/analytics/kpis
// Returns key performance indicators for the executive dashboard
export async function GET() {
  try {
    // In production, this would query the mv_daily_metrics materialized view
    // Example query:
    // SELECT
    //   SUM(applications) as total_applications,
    //   SUM(settlements) as total_settlements,
    //   SUM(revenue) as total_revenue,
    //   AVG(avg_settlement_probability) as avg_probability
    // FROM mv_daily_metrics
    // WHERE date >= NOW() - INTERVAL '30 days'

    const kpis = generateKPIs()

    return NextResponse.json({
      success: true,
      data: kpis,
      generated_at: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error fetching KPIs:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch KPIs" }, { status: 500 })
  }
}
