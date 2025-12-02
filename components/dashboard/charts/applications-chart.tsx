"use client"

import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts"
import type { DailyMetric } from "@/lib/mock-data"

interface ApplicationsChartProps {
  data: DailyMetric[]
}

export function ApplicationsChart({ data }: ApplicationsChartProps) {
  const chartData = useMemo(() => {
    return data.slice(-14).map((d) => ({
      date: new Date(d.date).toLocaleDateString("en-AU", { day: "numeric", month: "short" }),
      applications: d.applications,
      approvals: d.approvals,
      settlements: d.settlements,
    }))
  }, [data])

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 15%)" vertical={false} />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }}
            tickMargin={8}
          />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 12 }} width={40} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(0, 0%, 7%)",
              border: "1px solid hsl(0, 0%, 15%)",
              borderRadius: "8px",
              padding: "12px",
            }}
            labelStyle={{ color: "hsl(0, 0%, 95%)", marginBottom: "8px" }}
          />
          <Legend
            wrapperStyle={{ paddingTop: "20px" }}
            formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
          />
          <Bar dataKey="applications" name="Applications" fill="hsl(250, 89%, 66%)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="approvals" name="Approvals" fill="hsl(172, 66%, 50%)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="settlements" name="Settlements" fill="hsl(142, 71%, 45%)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
