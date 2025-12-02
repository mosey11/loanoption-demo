"use client"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { PredictionResult } from "@/lib/mock-data"

interface PredictionCardProps {
  prediction: PredictionResult
}

export function PredictionCard({ prediction }: PredictionCardProps) {
  const riskColors = {
    low: "bg-green-500/20 text-green-500 border-green-500/30",
    medium: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30",
    high: "bg-red-500/20 text-red-500 border-red-500/30",
  }

  const probabilityColor =
    prediction.probability >= 65 ? "text-green-500" : prediction.probability >= 40 ? "text-yellow-500" : "text-red-500"

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-sm text-muted-foreground">{prediction.applicationId}</span>
        <Badge variant="outline" className={cn("text-xs", riskColors[prediction.riskSegment])}>
          {prediction.riskSegment.toUpperCase()} RISK
        </Badge>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline gap-1">
          <span className={cn("text-3xl font-bold", probabilityColor)}>{prediction.probability}%</span>
          <span className="text-sm text-muted-foreground">settlement probability</span>
        </div>
        <div className="mt-2">
          <Progress value={prediction.probability} className="h-2" />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{prediction.confidence}% model confidence</p>
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Key Factors</p>
        <div className="mt-2 space-y-1.5">
          {prediction.factors.slice(0, 3).map((factor) => (
            <div key={factor.name} className="flex items-center justify-between text-sm">
              <span className="text-foreground">{factor.name}</span>
              <span className={cn("font-medium", factor.direction === "positive" ? "text-green-500" : "text-red-500")}>
                {factor.direction === "positive" ? "+" : "-"}
                {(factor.impact * 100).toFixed(0)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
