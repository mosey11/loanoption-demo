"use client"

import { useMemo } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { LenderTable } from "@/components/dashboard/lender-table"
import { KPICard } from "@/components/dashboard/kpi-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Building2, TrendingUp, Clock, DollarSign } from "lucide-react"
import { generateLenderPerformance } from "@/lib/mock-data"

export default function LendersPage() {
  const lenders = useMemo(() => generateLenderPerformance(), [])

  const totalApplications = lenders.reduce((sum, l) => sum + l.totalApplications, 0)
  const totalSettled = lenders.reduce((sum, l) => sum + l.settledCount, 0)
  const totalRevenue = lenders.reduce((sum, l) => sum + l.totalRevenue, 0)
  const avgApprovalDays = lenders.reduce((sum, l) => sum + l.avgApprovalDays, 0) / lenders.length

  const chartData = lenders.slice(0, 8).map((l) => ({
    name: l.code,
    approvalRate: l.approvalRate,
    settlementRate: l.settlementRate,
  }))

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64">
        <Header title="Lender Analytics" description="Performance metrics and conversion rates by lender" />

        <div className="p-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <KPICard title="Total Lenders" value={lenders.length} icon={Building2} />
            <KPICard title="Total Applications" value={totalApplications} icon={TrendingUp} />
            <KPICard title="Avg Approval Time" value={`${avgApprovalDays.toFixed(1)} days`} icon={Clock} />
            <KPICard title="Total Revenue" value={totalRevenue} format="currency" icon={DollarSign} />
          </div>

          {/* Charts */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium">Approval Rate by Lender</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ left: 0 }}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(0, 0%, 15%)"
                        horizontal={true}
                        vertical={false}
                      />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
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
                        tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }}
                        width={50}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(0, 0%, 7%)",
                          border: "1px solid hsl(0, 0%, 15%)",
                          borderRadius: "8px",
                        }}
                        formatter={(value: number) => [`${value}%`, "Approval Rate"]}
                      />
                      <Bar dataKey="approvalRate" radius={[0, 4, 4, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              entry.approvalRate >= 70
                                ? "hsl(142, 71%, 45%)"
                                : entry.approvalRate >= 50
                                  ? "hsl(43, 96%, 56%)"
                                  : "hsl(0, 72%, 51%)"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium">Settlement Rate by Lender</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ left: 0 }}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(0, 0%, 15%)"
                        horizontal={true}
                        vertical={false}
                      />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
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
                        tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }}
                        width={50}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(0, 0%, 7%)",
                          border: "1px solid hsl(0, 0%, 15%)",
                          borderRadius: "8px",
                        }}
                        formatter={(value: number) => [`${value}%`, "Settlement Rate"]}
                      />
                      <Bar dataKey="settlementRate" radius={[0, 4, 4, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              entry.settlementRate >= 80
                                ? "hsl(172, 66%, 50%)"
                                : entry.settlementRate >= 60
                                  ? "hsl(199, 89%, 48%)"
                                  : "hsl(280, 65%, 60%)"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Full Table */}
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium">All Lenders</CardTitle>
              </CardHeader>
              <CardContent>
                <LenderTable data={lenders} showAll />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
