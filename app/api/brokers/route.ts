import { NextResponse } from "next/server"
import { generateBrokerPerformance } from "@/lib/mock-data"

// GET /api/brokers
// Returns all broker performance metrics
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const sortBy = searchParams.get("sortBy") || "totalCommission"
    const sortDir = searchParams.get("sortDir") || "desc"
    const limit = Number.parseInt(searchParams.get("limit") || "100", 10)

    // In production, query mv_broker_performance:
    // SELECT * FROM mv_broker_performance
    // ORDER BY ${sortBy} ${sortDir}
    // LIMIT ${limit}

    const brokers = generateBrokerPerformance()

    brokers.sort((a, b) => {
      const aVal = a[sortBy as keyof typeof a]
      const bVal = b[sortBy as keyof typeof b]
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal
      }
      return 0
    })

    return NextResponse.json({
      success: true,
      data: brokers.slice(0, limit),
      count: brokers.length,
    })
  } catch (error) {
    console.error("Error fetching brokers:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch brokers" }, { status: 500 })
  }
}
