"use client"

import { useMemo } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { KPICard } from "@/components/dashboard/kpi-card"
import { RevenueChart } from "@/components/dashboard/charts/revenue-chart"
import { ApplicationsChart } from "@/components/dashboard/charts/applications-chart"
import { FunnelChart } from "@/components/dashboard/charts/funnel-chart"
import { LenderTable } from "@/components/dashboard/lender-table"
import { BrokerTable } from "@/components/dashboard/broker-table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, DollarSign, CheckCircle, TrendingUp, ArrowRight, Clock, Target } from "lucide-react"
import {
  generateDailyMetrics,
  generateKPIs,
  generateLenderPerformance,
  generateBrokerPerformance,
  generateFunnelData,
} from "@/lib/mock-data"
import Link from "next/link"

export default function DashboardPage() {
  const dailyMetrics = useMemo(() => generateDailyMetrics(90), [])
  const kpis = useMemo(() => generateKPIs(), [])
  const lenders = useMemo(() => generateLenderPerformance(), [])
  const brokers = useMemo(() => generateBrokerPerformance(), [])
  const funnel = useMemo(() => generateFunnelData(), [])

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64">
        <Header title="Executive Overview" description="Real-time insights across your lending operations" />

        <div className="p-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <KPICard
              title="Applications (30d)"
              value={kpis.totalApplications}
              trend={kpis.trends.applications}
              icon={FileText}
            />
            <KPICard
              title="Settlements (30d)"
              value={kpis.totalSettlements}
              trend={kpis.trends.settlements}
              icon={CheckCircle}
            />
            <KPICard
              title="Revenue (30d)"
              value={kpis.totalRevenue}
              trend={kpis.trends.revenue}
              format="currency"
              icon={DollarSign}
            />
            <KPICard title="Conversion Rate" value={kpis.conversionRate} format="percent" icon={Target} />
          </div>

          {/* Secondary KPIs */}
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                <Clock className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Processing Time</p>
                <p className="text-xl font-bold text-foreground">{kpis.avgProcessingDays} days</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Settlement Probability</p>
                <p className="text-xl font-bold text-foreground">{kpis.avgSettlementProbability}%</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                <DollarSign className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Volume (30d)</p>
                <p className="text-xl font-bold text-foreground">${(kpis.totalVolume / 1000000).toFixed(1)}M</p>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium">Revenue Trend</CardTitle>
                <span className="text-xs text-muted-foreground">Last 30 days</span>
              </CardHeader>
              <CardContent>
                <RevenueChart data={dailyMetrics} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium">Application Pipeline</CardTitle>
                <span className="text-xs text-muted-foreground">Last 14 days</span>
              </CardHeader>
              <CardContent>
                <ApplicationsChart data={dailyMetrics} />
              </CardContent>
            </Card>
          </div>

          {/* Funnel + Tables */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium">Conversion Funnel</CardTitle>
                <Link href="/funnel">
                  <Button variant="ghost" size="sm" className="text-xs">
                    View Details
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <FunnelChart data={funnel} />
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium">Top Lenders</CardTitle>
                <Link href="/lenders">
                  <Button variant="ghost" size="sm" className="text-xs">
                    View All
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <LenderTable data={lenders} />
              </CardContent>
            </Card>
          </div>

          {/* Broker Performance */}
          <div className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium">Broker Leaderboard</CardTitle>
                <Link href="/brokers">
                  <Button variant="ghost" size="sm" className="text-xs">
                    View All
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <BrokerTable data={brokers} />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
