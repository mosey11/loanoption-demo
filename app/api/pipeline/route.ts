import { NextResponse } from "next/server"

interface PipelineJob {
  id: string
  name: string
  status: "idle" | "running" | "success" | "error"
  lastRun: string | null
  duration: string | null
  recordsProcessed: number
  qualityScore: number
}

// In-memory job state (in production, use a database or job queue)
const jobs: PipelineJob[] = [
  {
    id: "1",
    name: "MongoDB Lead Import",
    status: "idle",
    lastRun: null,
    duration: null,
    recordsProcessed: 0,
    qualityScore: 0,
  },
  {
    id: "2",
    name: "MongoDB Application Import",
    status: "idle",
    lastRun: null,
    duration: null,
    recordsProcessed: 0,
    qualityScore: 0,
  },
  {
    id: "3",
    name: "Data Validation & Cleaning",
    status: "idle",
    lastRun: null,
    duration: null,
    recordsProcessed: 0,
    qualityScore: 0,
  },
  {
    id: "4",
    name: "Analytics View Refresh",
    status: "idle",
    lastRun: null,
    duration: null,
    recordsProcessed: 0,
    qualityScore: 0,
  },
  {
    id: "5",
    name: "Settlement Prediction Model",
    status: "idle",
    lastRun: null,
    duration: null,
    recordsProcessed: 0,
    qualityScore: 0,
  },
]

// GET /api/pipeline
// Returns pipeline job status
export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: jobs,
      total_jobs: jobs.length,
      running: jobs.filter((j) => j.status === "running").length,
      successful: jobs.filter((j) => j.status === "success").length,
    })
  } catch (error) {
    console.error("Error fetching pipeline status:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch pipeline status" }, { status: 500 })
  }
}

// POST /api/pipeline
// Trigger a pipeline job
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { jobId, action } = body

    if (!jobId || !action) {
      return NextResponse.json({ success: false, error: "jobId and action are required" }, { status: 400 })
    }

    const job = jobs.find((j) => j.id === jobId)
    if (!job) {
      return NextResponse.json({ success: false, error: "Job not found" }, { status: 404 })
    }

    if (action === "run") {
      job.status = "running"

      // In production, this would:
      // 1. Add job to a queue (e.g., Bull, SQS)
      // 2. Worker picks up the job
      // 3. Execute the appropriate Python ETL script
      // 4. Update status on completion

      // Simulate job completion
      setTimeout(() => {
        job.status = "success"
        job.lastRun = new Date().toISOString()
        job.duration = `${Math.floor(Math.random() * 5) + 1}m ${Math.floor(Math.random() * 60)}s`
        job.recordsProcessed = Math.floor(Math.random() * 3000) + 500
        job.qualityScore = 0.85 + Math.random() * 0.15
      }, 3000)
    }

    return NextResponse.json({
      success: true,
      data: job,
      message: `Job ${job.name} has been ${action === "run" ? "started" : action}`,
    })
  } catch (error) {
    console.error("Error triggering pipeline job:", error)
    return NextResponse.json({ success: false, error: "Failed to trigger pipeline job" }, { status: 500 })
  }
}
