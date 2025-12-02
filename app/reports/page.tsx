"use client"

import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Calendar, Clock, BarChart3, Users, Building2, TrendingUp } from "lucide-react"

const reports = [
  {
    id: "1",
    name: "Monthly Executive Summary",
    description: "High-level KPIs, revenue trends, and strategic insights",
    category: "Executive",
    icon: BarChart3,
    lastGenerated: "2024-01-15",
    frequency: "Monthly",
    format: "PDF",
  },
  {
    id: "2",
    name: "Lender Performance Report",
    description: "Detailed breakdown of approval rates, settlement times, and revenue by lender",
    category: "Lenders",
    icon: Building2,
    lastGenerated: "2024-01-14",
    frequency: "Weekly",
    format: "Excel",
  },
  {
    id: "3",
    name: "Broker Commission Statement",
    description: "Individual broker performance, settlements, and commission calculations",
    category: "Brokers",
    icon: Users,
    lastGenerated: "2024-01-15",
    frequency: "Monthly",
    format: "PDF",
  },
  {
    id: "4",
    name: "Pipeline Health Report",
    description: "Funnel analysis, dropoff points, and conversion optimization recommendations",
    category: "Operations",
    icon: TrendingUp,
    lastGenerated: "2024-01-13",
    frequency: "Weekly",
    format: "PDF",
  },
  {
    id: "5",
    name: "Settlement Forecast",
    description: "30/60/90 day revenue projections based on current pipeline",
    category: "Finance",
    icon: Calendar,
    lastGenerated: "2024-01-15",
    frequency: "Daily",
    format: "Excel",
  },
  {
    id: "6",
    name: "Data Quality Audit",
    description: "ETL pipeline health, validation errors, and data completeness metrics",
    category: "Technical",
    icon: FileText,
    lastGenerated: "2024-01-12",
    frequency: "Weekly",
    format: "PDF",
  },
]

export default function ReportsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64">
        <Header title="Reports" description="Generate and download analytics reports" />

        <div className="p-6">
          {/* Quick Stats */}
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Available Reports</p>
                  <p className="text-2xl font-bold text-foreground">{reports.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                  <Download className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Downloads This Month</p>
                  <p className="text-2xl font-bold text-foreground">47</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                  <Calendar className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Scheduled Reports</p>
                  <p className="text-2xl font-bold text-foreground">12</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10">
                  <Clock className="h-5 w-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Last Generated</p>
                  <p className="text-2xl font-bold text-foreground">2h ago</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Reports Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <Card key={report.id} className="group transition-colors hover:border-primary/50">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <report.icon className="h-5 w-5 text-primary" />
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {report.category}
                    </Badge>
                  </div>
                  <CardTitle className="mt-4 text-base font-medium">{report.name}</CardTitle>
                  <CardDescription className="text-sm">{report.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <span>{report.frequency}</span>
                      <span className="text-xs">|</span>
                      <span>{report.format}</span>
                    </div>
                    <span>Last: {report.lastGenerated}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" className="flex-1">
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                    <Button size="sm" variant="outline">
                      Schedule
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Custom Report Builder */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-base font-medium">Custom Report Builder</CardTitle>
              <CardDescription>Create a custom report with specific metrics and date ranges</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border py-12">
                <div className="text-center">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-sm font-medium text-foreground">Build Custom Report</p>
                  <p className="mt-1 text-xs text-muted-foreground">Select metrics, filters, and export format</p>
                  <Button className="mt-4 bg-transparent" variant="outline">
                    Start Building
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
