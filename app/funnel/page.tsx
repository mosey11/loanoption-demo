"use client"

import { useMemo } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { FunnelChart } from "@/components/dashboard/charts/funnel-chart"
import { KPICard } from "@/components/dashboard/kpi-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react"
import { generateFunnelData, generateDailyMetrics } from "@/lib/mock-data"

export default function FunnelPage() {
  const funnel = useMemo(() => generateFunnelData(), [])
  const dailyMetrics = useMemo(() => generateDailyMetrics(30), [])

  const intakeToSettlement =
    funnel.length > 0 ? Math.round((funnel[funnel.length - 1].count / funnel[0].count) * 100) : 0
  const biggestDropoff = funnel.reduce((max, stage) => (stage.dropoff > max.dropoff ? stage : max), {
    stage: "",
    dropoff: 0,
  })
  const totalDropped = funnel[0].count - funnel[funnel.length - 1].count

  const dropoffData = dailyMetrics.map((d) => ({
    date: new Date(d.date).toLocaleDateString("en-AU", { day: "numeric", month: "short" }),
    applications: d.applications,
    declines: d.declines,
    dropoffRate: d.applications > 0 ? Math.round(((d.applications - d.settlements) / d.applications) * 100) : 0,
  }))

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64">
        <Header title="Funnel Analysis" description="Application pipeline stages and conversion bottlenecks" />

        <div className="p-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <KPICard title="Overall Conversion" value={intakeToSettlement} format="percent" icon={TrendingUp} />
            <KPICard
              title="Biggest Dropoff"
              value={`${biggestDropoff.stage} (${biggestDropoff.dropoff}%)`}
              icon={AlertTriangle}
            />
            <KPICard title="Total Dropped" value={totalDropped} icon={TrendingDown} />
            <KPICard title="Settlements" value={funnel[funnel.length - 1]?.count || 0} icon={CheckCircle} />
          </div>

          {/* Main Funnel */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium">Pipeline Funnel</CardTitle>
              </CardHeader>
              <CardContent>
                <FunnelChart data={funnel} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium">Stage Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {funnel.map((stage, index) => (
                    <div key={stage.stage} className="rounded-lg border border-border bg-secondary/30 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                            {index + 1}
                          </div>
                          <span className="font-medium text-foreground">{stage.stage}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-foreground">{stage.count.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">{stage.percentage}% of intake</p>
                        </div>
                      </div>
                      {stage.dropoff > 0 && (
                        <div className="mt-2 flex items-center gap-1 text-sm text-red-500">
                          <TrendingDown className="h-3 w-3" />
                          <span>{stage.dropoff}% dropoff from previous stage</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Dropoff Trend */}
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium">Daily Dropoff Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dropoffData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="dropoffGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 15%)" vertical={false} />
                      <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }}
                        tickFormatter={(v) => `${v}%`}
                        domain={[0, 100]}
                        width={50}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(0, 0%, 7%)",
                          border: "1px solid hsl(0, 0%, 15%)",
                          borderRadius: "8px",
                        }}
                        formatter={(value: number) => [`${value}%`, "Dropoff Rate"]}
                      />
                      <Area
                        type="monotone"
                        dataKey="dropoffRate"
                        stroke="hsl(0, 72%, 51%)"
                        strokeWidth={2}
                        fill="url(#dropoffGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
