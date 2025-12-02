"use client"

import { useMemo } from "react"
import type { FunnelStage } from "@/lib/mock-data"

interface FunnelChartProps {
  data: FunnelStage[]
}

export function FunnelChart({ data }: FunnelChartProps) {
  const maxCount = useMemo(() => Math.max(...data.map((d) => d.count)), [data])

  return (
    <div className="space-y-3">
      {data.map((stage, index) => {
        const width = (stage.count / maxCount) * 100
        const colors = ["bg-primary", "bg-blue-500", "bg-cyan-500", "bg-accent", "bg-green-500"]

        return (
          <div key={stage.stage} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">{stage.stage}</span>
              <div className="flex items-center gap-3">
                <span className="text-muted-foreground">{stage.count.toLocaleString()}</span>
                <span className="w-12 text-right font-medium text-foreground">{stage.percentage}%</span>
                {stage.dropoff > 0 && (
                  <span className="w-16 text-right text-xs text-red-500">-{stage.dropoff}% drop</span>
                )}
              </div>
            </div>
            <div className="h-8 w-full overflow-hidden rounded-lg bg-secondary">
              <div className={`h-full ${colors[index]} transition-all duration-500`} style={{ width: `${width}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
