"use client"

import { useMemo, useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { PredictionCard } from "@/components/dashboard/prediction-card"
import { KPICard } from "@/components/dashboard/kpi-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts"
import { Brain, Target, AlertTriangle, TrendingUp } from "lucide-react"
import { generatePredictions } from "@/lib/mock-data"

export default function PredictionsPage() {
  const predictions = useMemo(() => generatePredictions(24), [])
  const [filter, setFilter] = useState<"all" | "low" | "medium" | "high">("all")

  const filteredPredictions = predictions.filter((p) => filter === "all" || p.riskSegment === filter)

  const riskDistribution = [
    { name: "Low Risk", value: predictions.filter((p) => p.riskSegment === "low").length, color: "hsl(142, 71%, 45%)" },
    {
      name: "Medium Risk",
      value: predictions.filter((p) => p.riskSegment === "medium").length,
      color: "hsl(43, 96%, 56%)",
    },
    { name: "High Risk", value: predictions.filter((p) => p.riskSegment === "high").length, color: "hsl(0, 72%, 51%)" },
  ]

  const avgProbability = Math.round(predictions.reduce((sum, p) => sum + p.probability, 0) / predictions.length)
  const avgConfidence = Math.round(predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length)
  const highRiskCount = predictions.filter((p) => p.riskSegment === "high").length

  // Aggregate factor importance
  const factorImportance = predictions
    .flatMap((p) => p.factors)
    .reduce(
      (acc, f) => {
        const existing = acc.find((a) => a.name === f.name)
        if (existing) {
          existing.impact += f.impact
          existing.count += 1
        } else {
          acc.push({ name: f.name, impact: f.impact, count: 1 })
        }
        return acc
      },
      [] as Array<{ name: string; impact: number; count: number }>,
    )
    .map((f) => ({ ...f, avgImpact: Math.round((f.impact / f.count) * 100) }))
    .sort((a, b) => b.avgImpact - a.avgImpact)
    .slice(0, 6)

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64">
        <Header title="Settlement Prediction" description="ML-powered settlement probability and risk scoring" />

        <div className="p-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <KPICard title="Avg Settlement Probability" value={avgProbability} format="percent" icon={Target} />
            <KPICard title="Model Confidence" value={avgConfidence} format="percent" icon={Brain} />
            <KPICard title="High Risk Applications" value={highRiskCount} icon={AlertTriangle} />
            <KPICard title="Predictions Generated" value={predictions.length} icon={TrendingUp} />
          </div>

          {/* Charts */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium">Risk Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={riskDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {riskDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(0, 0%, 7%)",
                          border: "1px solid hsl(0, 0%, 15%)",
                          borderRadius: "8px",
                        }}
                        formatter={(value: number) => [value, "Applications"]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 flex justify-center gap-6">
                  {riskDistribution.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm text-muted-foreground">{item.name}</span>
                      <span className="font-medium text-foreground">{item.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium">Feature Importance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={factorImportance} layout="vertical" margin={{ left: 20, right: 20 }}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(0, 0%, 15%)"
                        horizontal={true}
                        vertical={false}
                      />
                      <XAxis
                        type="number"
                        domain={[0, 25]}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 11 }}
                        width={120}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(0, 0%, 7%)",
                          border: "1px solid hsl(0, 0%, 15%)",
                          borderRadius: "8px",
                        }}
                        formatter={(value: number) => [`${value}%`, "Avg Impact"]}
                      />
                      <Bar dataKey="avgImpact" fill="hsl(250, 89%, 66%)" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Predictions Grid */}
          <div className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium">Application Predictions</CardTitle>
                <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
                  <TabsList>
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="low">Low Risk</TabsTrigger>
                    <TabsTrigger value="medium">Medium</TabsTrigger>
                    <TabsTrigger value="high">High Risk</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredPredictions.map((prediction) => (
                    <PredictionCard key={prediction.applicationId} prediction={prediction} />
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
