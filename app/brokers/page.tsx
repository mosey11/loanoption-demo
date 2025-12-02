"use client"

import { useMemo } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { BrokerTable } from "@/components/dashboard/broker-table"
import { KPICard } from "@/components/dashboard/kpi-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts"
import { Users, FileText, DollarSign, Target } from "lucide-react"
import { generateBrokerPerformance } from "@/lib/mock-data"

export default function BrokersPage() {
  const brokers = useMemo(() => generateBrokerPerformance(), [])

  const totalBrokers = brokers.length
  const totalLeads = brokers.reduce((sum, b) => sum + b.totalLeads, 0)
  const totalCommission = brokers.reduce((sum, b) => sum + b.totalCommission, 0)
  const avgConversion = brokers.reduce((sum, b) => sum + b.appToSettlementRate, 0) / brokers.length

  const chartData = brokers.map((b) => ({
    name: b.name.split(" ")[0],
    leads: b.totalLeads,
    settlements: b.settledApplications,
    commission: Math.round(b.totalCommission / 1000),
  }))

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64">
        <Header
          title="Broker Performance"
          description="Individual broker metrics, conversions, and commission tracking"
        />

        <div className="p-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <KPICard title="Active Brokers" value={totalBrokers} icon={Users} />
            <KPICard title="Total Leads" value={totalLeads} icon={FileText} />
            <KPICard title="Avg Conversion" value={avgConversion.toFixed(0)} format="percent" icon={Target} />
            <KPICard title="Total Commission" value={totalCommission} format="currency" icon={DollarSign} />
          </div>

          {/* Charts */}
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium">Performance by Broker</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 15%)" vertical={false} />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }}
                        width={40}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(0, 0%, 7%)",
                          border: "1px solid hsl(0, 0%, 15%)",
                          borderRadius: "8px",
                        }}
                      />
                      <Legend
                        wrapperStyle={{ paddingTop: "20px" }}
                        formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
                      />
                      <Bar dataKey="leads" name="Leads" fill="hsl(250, 89%, 66%)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="settlements" name="Settlements" fill="hsl(172, 66%, 50%)" radius={[4, 4, 0, 0]} />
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
                <CardTitle className="text-base font-medium">All Brokers</CardTitle>
              </CardHeader>
              <CardContent>
                <BrokerTable data={brokers} showAll />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
