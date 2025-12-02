import { NextResponse } from "next/server"
import { generateFunnelData } from "@/lib/mock-data"

// GET /api/analytics/funnel
// Returns funnel stage metrics
export async function GET() {
  try {
    // In production, query:
    // SELECT
    //   stage,
    //   COUNT(*) as count,
    //   ROUND(COUNT(*)::decimal / (SELECT COUNT(*) FROM applications WHERE stage = 'intake') * 100, 1) as percentage
    // FROM applications
    // WHERE submitted_at >= NOW() - INTERVAL '90 days'
    // GROUP BY stage
    // ORDER BY CASE stage
    //   WHEN 'intake' THEN 1
    //   WHEN 'documentation' THEN 2
    //   WHEN 'assessment' THEN 3
    //   WHEN 'approval' THEN 4
    //   WHEN 'settlement' THEN 5
    // END

    const funnel = generateFunnelData()

    return NextResponse.json({
      success: true,
      data: funnel,
      total_intake: funnel[0]?.count || 0,
      total_settled: funnel[funnel.length - 1]?.count || 0,
    })
  } catch (error) {
    console.error("Error fetching funnel data:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch funnel data" }, { status: 500 })
  }
}
