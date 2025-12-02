// Mock data for development - simulates API responses
export interface DailyMetric {
  date: string
  applications: number
  approvals: number
  settlements: number
  declines: number
  revenue: number
  volume: number
}

export interface LenderPerformance {
  id: string
  name: string
  code: string
  totalApplications: number
  approvedCount: number
  settledCount: number
  declinedCount: number
  approvalRate: number
  settlementRate: number
  avgApprovalDays: number
  totalRevenue: number
  totalVolume: number
}

export interface BrokerPerformance {
  id: string
  name: string
  email: string
  totalLeads: number
  convertedLeads: number
  totalApplications: number
  settledApplications: number
  leadToAppRate: number
  appToSettlementRate: number
  totalCommission: number
  totalVolume: number
}

export interface FunnelStage {
  stage: string
  count: number
  percentage: number
  dropoff: number
}

export interface KPIData {
  totalApplications: number
  totalApprovals: number
  totalSettlements: number
  totalRevenue: number
  avgSettlementProbability: number
  conversionRate: number
  avgProcessingDays: number
  totalVolume: number
  trends: {
    applications: number
    approvals: number
    settlements: number
    revenue: number
  }
}

// Generate realistic daily metrics for the past 90 days
export function generateDailyMetrics(days = 90): DailyMetric[] {
  const metrics: DailyMetric[] = []
  const today = new Date()

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)

    // Add some seasonality and randomness
    const dayOfWeek = date.getDay()
    const weekendFactor = dayOfWeek === 0 || dayOfWeek === 6 ? 0.4 : 1
    const trendFactor = 1 + (days - i) * 0.003 // Slight upward trend

    const baseApplications = Math.floor((25 + Math.random() * 15) * weekendFactor * trendFactor)
    const approvalRate = 0.55 + Math.random() * 0.15
    const settlementRate = 0.7 + Math.random() * 0.15

    metrics.push({
      date: date.toISOString().split("T")[0],
      applications: baseApplications,
      approvals: Math.floor(baseApplications * approvalRate),
      settlements: Math.floor(baseApplications * approvalRate * settlementRate),
      declines: Math.floor(baseApplications * (1 - approvalRate) * 0.7),
      revenue: Math.floor(baseApplications * approvalRate * settlementRate * 4500 + Math.random() * 10000),
      volume: Math.floor(baseApplications * 380000 + Math.random() * 50000),
    })
  }

  return metrics
}

// Generate lender performance data
export function generateLenderPerformance(): LenderPerformance[] {
  const lenders = [
    { name: "Commonwealth Bank", code: "CBA" },
    { name: "Westpac", code: "WBC" },
    { name: "ANZ", code: "ANZ" },
    { name: "NAB", code: "NAB" },
    { name: "Macquarie", code: "MQG" },
    { name: "Pepper Money", code: "PEP" },
    { name: "Liberty Financial", code: "LIB" },
    { name: "Latitude", code: "LAT" },
    { name: "Resimac", code: "RES" },
    { name: "Bluestone", code: "BLU" },
  ]

  return lenders
    .map((lender, index) => {
      const totalApplications = 150 + Math.floor(Math.random() * 350)
      const approvalRate = 0.5 + Math.random() * 0.35
      const settlementRate = 0.65 + Math.random() * 0.25
      const approvedCount = Math.floor(totalApplications * approvalRate)
      const settledCount = Math.floor(approvedCount * settlementRate)

      return {
        id: `lender-${index + 1}`,
        name: lender.name,
        code: lender.code,
        totalApplications,
        approvedCount,
        settledCount,
        declinedCount: Math.floor(totalApplications * (1 - approvalRate) * 0.8),
        approvalRate: Math.round(approvalRate * 100),
        settlementRate: Math.round(settlementRate * 100),
        avgApprovalDays: Math.round((2 + Math.random() * 5) * 10) / 10,
        totalRevenue: Math.floor(settledCount * 4200 + Math.random() * 50000),
        totalVolume: Math.floor(settledCount * 420000 + Math.random() * 1000000),
      }
    })
    .sort((a, b) => b.settlementRate - a.settlementRate)
}

// Generate broker performance data
export function generateBrokerPerformance(): BrokerPerformance[] {
  const brokers = [
    { name: "Sarah Mitchell", email: "sarah.mitchell@loanoptions.ai" },
    { name: "James Wilson", email: "james.wilson@loanoptions.ai" },
    { name: "Emma Thompson", email: "emma.thompson@loanoptions.ai" },
    { name: "Michael Chen", email: "michael.chen@loanoptions.ai" },
    { name: "Lisa Anderson", email: "lisa.anderson@loanoptions.ai" },
    { name: "David Kumar", email: "david.kumar@loanoptions.ai" },
    { name: "Rachel O'Brien", email: "rachel.obrien@loanoptions.ai" },
    { name: "Tom Nguyen", email: "tom.nguyen@loanoptions.ai" },
  ]

  return brokers
    .map((broker, index) => {
      const totalLeads = 80 + Math.floor(Math.random() * 120)
      const leadToAppRate = 0.5 + Math.random() * 0.35
      const appToSettlementRate = 0.3 + Math.random() * 0.35
      const totalApplications = Math.floor(totalLeads * leadToAppRate)
      const settledApplications = Math.floor(totalApplications * appToSettlementRate)

      return {
        id: `broker-${index + 1}`,
        name: broker.name,
        email: broker.email,
        totalLeads,
        convertedLeads: Math.floor(totalLeads * leadToAppRate),
        totalApplications,
        settledApplications,
        leadToAppRate: Math.round(leadToAppRate * 100),
        appToSettlementRate: Math.round(appToSettlementRate * 100),
        totalCommission: Math.floor(settledApplications * 4800 + Math.random() * 20000),
        totalVolume: Math.floor(settledApplications * 400000 + Math.random() * 500000),
      }
    })
    .sort((a, b) => b.totalCommission - a.totalCommission)
}

// Generate funnel data
export function generateFunnelData(): FunnelStage[] {
  const intake = 1000 + Math.floor(Math.random() * 500)
  const documentation = Math.floor(intake * (0.75 + Math.random() * 0.1))
  const assessment = Math.floor(documentation * (0.7 + Math.random() * 0.15))
  const approval = Math.floor(assessment * (0.65 + Math.random() * 0.15))
  const settlement = Math.floor(approval * (0.75 + Math.random() * 0.15))

  const stages = [
    { stage: "Intake", count: intake },
    { stage: "Documentation", count: documentation },
    { stage: "Assessment", count: assessment },
    { stage: "Approval", count: approval },
    { stage: "Settlement", count: settlement },
  ]

  return stages.map((s, i) => ({
    ...s,
    percentage: Math.round((s.count / intake) * 100),
    dropoff: i === 0 ? 0 : Math.round(((stages[i - 1].count - s.count) / stages[i - 1].count) * 100),
  }))
}

// Generate KPI summary
export function generateKPIs(): KPIData {
  const dailyMetrics = generateDailyMetrics(30)
  const last30 = dailyMetrics.slice(-30)
  const prev30 = dailyMetrics.slice(-60, -30)

  const sum = (arr: DailyMetric[], key: keyof DailyMetric) => arr.reduce((acc, m) => acc + (m[key] as number), 0)

  const calcTrend = (current: number, previous: number) =>
    previous === 0 ? 0 : Math.round(((current - previous) / previous) * 100)

  const currentApps = sum(last30, "applications")
  const prevApps = sum(prev30, "applications")
  const currentApprovals = sum(last30, "approvals")
  const prevApprovals = sum(prev30, "approvals")
  const currentSettlements = sum(last30, "settlements")
  const prevSettlements = sum(prev30, "settlements")
  const currentRevenue = sum(last30, "revenue")
  const prevRevenue = sum(prev30, "revenue")

  return {
    totalApplications: currentApps,
    totalApprovals: currentApprovals,
    totalSettlements: currentSettlements,
    totalRevenue: currentRevenue,
    avgSettlementProbability: 62 + Math.floor(Math.random() * 15),
    conversionRate: Math.round((currentSettlements / currentApps) * 100),
    avgProcessingDays: Math.round((3 + Math.random() * 3) * 10) / 10,
    totalVolume: sum(last30, "volume"),
    trends: {
      applications: calcTrend(currentApps, prevApps),
      approvals: calcTrend(currentApprovals, prevApprovals),
      settlements: calcTrend(currentSettlements, prevSettlements),
      revenue: calcTrend(currentRevenue, prevRevenue),
    },
  }
}

// Settlement probability prediction mock
export interface PredictionResult {
  applicationId: string
  probability: number
  confidence: number
  factors: Array<{
    name: string
    impact: number
    direction: "positive" | "negative"
  }>
  riskSegment: "low" | "medium" | "high"
}

export function generatePredictions(count = 20): PredictionResult[] {
  const factors = [
    "Credit Score",
    "Loan-to-Value Ratio",
    "Employment Stability",
    "Debt-to-Income Ratio",
    "Documentation Completeness",
    "Lender History",
    "Property Type",
    "Loan Amount",
  ]

  return Array.from({ length: count }, (_, i) => {
    const probability = 0.25 + Math.random() * 0.6
    const numFactors = 3 + Math.floor(Math.random() * 3)

    const selectedFactors = factors
      .sort(() => Math.random() - 0.5)
      .slice(0, numFactors)
      .map((name) => ({
        name,
        impact: Math.round((0.05 + Math.random() * 0.2) * 100) / 100,
        direction: Math.random() > 0.4 ? ("positive" as const) : ("negative" as const),
      }))

    return {
      applicationId: `APP-${String(1000 + i).padStart(6, "0")}`,
      probability: Math.round(probability * 100),
      confidence: 75 + Math.floor(Math.random() * 20),
      factors: selectedFactors,
      riskSegment: probability > 0.65 ? "low" : probability > 0.4 ? "medium" : "high",
    }
  })
}
