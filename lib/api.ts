// API client utilities for frontend data fetching

const API_BASE = "/api"

interface ApiResponse<T> {
  success: boolean
  data: T
  error?: string
  [key: string]: unknown
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`)
  }

  return response.json()
}

// KPIs
export async function fetchKPIs() {
  return fetchApi<ReturnType<typeof import("./mock-data").generateKPIs>>("/analytics/kpis")
}

// Daily Metrics
export async function fetchDailyMetrics(days = 30) {
  return fetchApi<ReturnType<typeof import("./mock-data").generateDailyMetrics>>(
    `/analytics/daily-metrics?days=${days}`,
  )
}

// Funnel Data
export async function fetchFunnelData() {
  return fetchApi<ReturnType<typeof import("./mock-data").generateFunnelData>>("/analytics/funnel")
}

// Lenders
export async function fetchLenders(params?: { sortBy?: string; sortDir?: string; limit?: number }) {
  const searchParams = new URLSearchParams()
  if (params?.sortBy) searchParams.set("sortBy", params.sortBy)
  if (params?.sortDir) searchParams.set("sortDir", params.sortDir)
  if (params?.limit) searchParams.set("limit", params.limit.toString())

  const query = searchParams.toString()
  return fetchApi<ReturnType<typeof import("./mock-data").generateLenderPerformance>>(
    `/lenders${query ? `?${query}` : ""}`,
  )
}

// Brokers
export async function fetchBrokers(params?: { sortBy?: string; sortDir?: string; limit?: number }) {
  const searchParams = new URLSearchParams()
  if (params?.sortBy) searchParams.set("sortBy", params.sortBy)
  if (params?.sortDir) searchParams.set("sortDir", params.sortDir)
  if (params?.limit) searchParams.set("limit", params.limit.toString())

  const query = searchParams.toString()
  return fetchApi<ReturnType<typeof import("./mock-data").generateBrokerPerformance>>(
    `/brokers${query ? `?${query}` : ""}`,
  )
}

// Predictions
export async function fetchPredictions(params?: { limit?: number; risk?: string }) {
  const searchParams = new URLSearchParams()
  if (params?.limit) searchParams.set("limit", params.limit.toString())
  if (params?.risk) searchParams.set("risk", params.risk)

  const query = searchParams.toString()
  return fetchApi<ReturnType<typeof import("./mock-data").generatePredictions>>(
    `/predictions${query ? `?${query}` : ""}`,
  )
}

export async function generatePrediction(applicationId: string) {
  return fetchApi<ReturnType<typeof import("./mock-data").generatePredictions>[0]>("/predictions", {
    method: "POST",
    body: JSON.stringify({ applicationId }),
  })
}

// Pipeline
export async function fetchPipelineStatus() {
  return fetchApi<
    Array<{
      id: string
      name: string
      status: string
      lastRun: string | null
      duration: string | null
      recordsProcessed: number
      qualityScore: number
    }>
  >("/pipeline")
}

export async function triggerPipelineJob(jobId: string, action: "run" | "stop" = "run") {
  return fetchApi<{
    id: string
    name: string
    status: string
  }>("/pipeline", {
    method: "POST",
    body: JSON.stringify({ jobId, action }),
  })
}
