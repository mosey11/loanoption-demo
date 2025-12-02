"use client"

import { useMemo } from "react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { DailyMetric } from "@/lib/mock-data"

interface RevenueChartProps {
  data: DailyMetric[]
}

export function RevenueChart({ data }: RevenueChartProps) {
  const chartData = useMemo(() => {
    return data.slice(-30).map((d) => ({
      date: new Date(d.date).toLocaleDateString("en-AU", { day: "numeric", month: "short" }),
      revenue: d.revenue,
      volume: Math.round(d.volume / 1000000),
    }))
  }, [data])

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(250, 89%, 66%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(250, 89%, 66%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 15%)" vertical={false} />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }}
            tickMargin={8}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }}
            tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            width={60}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(0, 0%, 7%)",
              border: "1px solid hsl(0, 0%, 15%)",
              borderRadius: "8px",
              padding: "12px",
            }}
            labelStyle={{ color: "hsl(0, 0%, 95%)", marginBottom: "4px" }}
            itemStyle={{ color: "hsl(250, 89%, 66%)" }}
            formatter={(value: number) => [
              new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(value),
              "Revenue",
            ]}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="hsl(250, 89%, 66%)"
            strokeWidth={2}
            fill="url(#revenueGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
