import { NextResponse } from "next/server"
import { generateLenderPerformance } from "@/lib/mock-data"

// GET /api/lenders
// Returns all lender performance metrics
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const sortBy = searchParams.get("sortBy") || "settlementRate"
    const sortDir = searchParams.get("sortDir") || "desc"
    const limit = Number.parseInt(searchParams.get("limit") || "100", 10)

    // In production, query mv_lender_performance:
    // SELECT * FROM mv_lender_performance
    // ORDER BY ${sortBy} ${sortDir}
    // LIMIT ${limit}

    const lenders = generateLenderPerformance()

    // Sort based on params
    lenders.sort((a, b) => {
      const aVal = a[sortBy as keyof typeof a]
      const bVal = b[sortBy as keyof typeof b]
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal
      }
      return 0
    })

    return NextResponse.json({
      success: true,
      data: lenders.slice(0, limit),
      count: lenders.length,
    })
  } catch (error) {
    console.error("Error fetching lenders:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch lenders" }, { status: 500 })
  }
}
