"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Database, Play, CheckCircle, AlertCircle, Clock, FileJson, Table, RefreshCw } from "lucide-react"

interface PipelineJob {
  id: string
  name: string
  status: "idle" | "running" | "success" | "error"
  lastRun: string | null
  duration: string | null
  recordsProcessed: number
  qualityScore: number
}

const initialJobs: PipelineJob[] = [
  {
    id: "1",
    name: "MongoDB Lead Import",
    status: "success",
    lastRun: "2024-01-15 14:30:00",
    duration: "2m 34s",
    recordsProcessed: 1250,
    qualityScore: 0.94,
  },
  {
    id: "2",
    name: "MongoDB Application Import",
    status: "success",
    lastRun: "2024-01-15 14:32:00",
    duration: "4m 12s",
    recordsProcessed: 3420,
    qualityScore: 0.91,
  },
  {
    id: "3",
    name: "Data Validation & Cleaning",
    status: "success",
    lastRun: "2024-01-15 14:36:00",
    duration: "1m 45s",
    recordsProcessed: 4670,
    qualityScore: 0.96,
  },
  {
    id: "4",
    name: "Analytics View Refresh",
    status: "idle",
    lastRun: "2024-01-15 12:00:00",
    duration: "45s",
    recordsProcessed: 0,
    qualityScore: 1.0,
  },
  {
    id: "5",
    name: "Settlement Prediction Model",
    status: "idle",
    lastRun: "2024-01-15 10:00:00",
    duration: "3m 20s",
    recordsProcessed: 500,
    qualityScore: 0.88,
  },
]

export default function PipelinePage() {
  const [jobs, setJobs] = useState<PipelineJob[]>(initialJobs)
  const [isRunningAll, setIsRunningAll] = useState(false)

  const runJob = (jobId: string) => {
    setJobs((prev) => prev.map((job) => (job.id === jobId ? { ...job, status: "running" as const } : job)))

    // Simulate job completion
    setTimeout(() => {
      setJobs((prev) =>
        prev.map((job) =>
          job.id === jobId
            ? {
                ...job,
                status: "success" as const,
                lastRun: new Date().toISOString().replace("T", " ").slice(0, 19),
                recordsProcessed: Math.floor(Math.random() * 2000) + 500,
                qualityScore: 0.85 + Math.random() * 0.15,
              }
            : job,
        ),
      )
    }, 3000)
  }

  const runAllJobs = () => {
    setIsRunningAll(true)
    jobs.forEach((job, index) => {
      setTimeout(() => runJob(job.id), index * 1500)
    })
    setTimeout(() => setIsRunningAll(false), jobs.length * 1500 + 3000)
  }

  const getStatusIcon = (status: PipelineJob["status"]) => {
    switch (status) {
      case "running":
        return <RefreshCw className="h-4 w-4 animate-spin text-primary" />
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "error":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getStatusBadge = (status: PipelineJob["status"]) => {
    const variants = {
      idle: "bg-secondary text-muted-foreground",
      running: "bg-primary/20 text-primary",
      success: "bg-green-500/20 text-green-500",
      error: "bg-red-500/20 text-red-500",
    }
    return <Badge className={variants[status]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64">
        <Header title="Data Pipeline" description="ETL jobs, data quality monitoring, and pipeline management" />

        <div className="p-6">
          {/* Pipeline Overview */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Database className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Jobs</p>
                  <p className="text-2xl font-bold text-foreground">{jobs.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Successful</p>
                  <p className="text-2xl font-bold text-foreground">
                    {jobs.filter((j) => j.status === "success").length}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                  <FileJson className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Records Processed</p>
                  <p className="text-2xl font-bold text-foreground">
                    {jobs.reduce((sum, j) => sum + j.recordsProcessed, 0).toLocaleString()}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10">
                  <Table className="h-5 w-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Avg Quality Score</p>
                  <p className="text-2xl font-bold text-foreground">
                    {((jobs.reduce((sum, j) => sum + j.qualityScore, 0) / jobs.length) * 100).toFixed(0)}%
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Run All Button */}
          <div className="mt-6 flex justify-end">
            <Button onClick={runAllJobs} disabled={isRunningAll}>
              {isRunningAll ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Running Pipeline...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Run Full Pipeline
                </>
              )}
            </Button>
          </div>

          {/* Jobs List */}
          <div className="mt-6 space-y-4">
            {jobs.map((job) => (
              <Card key={job.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {getStatusIcon(job.status)}
                      <div>
                        <p className="font-medium text-foreground">{job.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {job.lastRun ? `Last run: ${job.lastRun}` : "Never run"}
                          {job.duration && ` • Duration: ${job.duration}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Records</p>
                        <p className="font-medium text-foreground">{job.recordsProcessed.toLocaleString()}</p>
                      </div>
                      <div className="w-32">
                        <p className="mb-1 text-xs text-muted-foreground">
                          Quality: {(job.qualityScore * 100).toFixed(0)}%
                        </p>
                        <Progress value={job.qualityScore * 100} className="h-2" />
                      </div>
                      {getStatusBadge(job.status)}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => runJob(job.id)}
                        disabled={job.status === "running"}
                      >
                        {job.status === "running" ? "Running..." : "Run"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Schema Info */}
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium">Database Schema</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {[
                    { name: "leads", rows: "12,450" },
                    { name: "applications", rows: "8,320" },
                    { name: "lenders", rows: "10" },
                    { name: "brokers", rows: "8" },
                    { name: "settlements", rows: "3,150" },
                    { name: "application_events", rows: "45,200" },
                    { name: "staging_leads", rows: "1,250" },
                    { name: "staging_applications", rows: "890" },
                  ].map((table) => (
                    <div key={table.name} className="rounded-lg border border-border bg-secondary/30 p-3">
                      <p className="font-mono text-sm text-foreground">{table.name}</p>
                      <p className="text-xs text-muted-foreground">{table.rows} rows</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
