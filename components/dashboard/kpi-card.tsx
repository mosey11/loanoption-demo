import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface KPICardProps {
  title: string
  value: string | number
  trend?: number
  trendLabel?: string
  icon?: LucideIcon
  format?: "number" | "currency" | "percent"
  className?: string
}

export function KPICard({
  title,
  value,
  trend,
  trendLabel = "vs last period",
  icon: Icon,
  format = "number",
  className,
}: KPICardProps) {
  const formattedValue = () => {
    if (typeof value === "string") return value
    switch (format) {
      case "currency":
        return new Intl.NumberFormat("en-AU", {
          style: "currency",
          currency: "AUD",
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(value)
      case "percent":
        return `${value}%`
      default:
        return new Intl.NumberFormat("en-AU").format(value)
    }
  }

  const TrendIcon = trend && trend > 0 ? TrendingUp : trend && trend < 0 ? TrendingDown : Minus
  const trendColor =
    trend && trend > 0 ? "text-green-500" : trend && trend < 0 ? "text-red-500" : "text-muted-foreground"

  return (
    <div className={cn("rounded-xl border border-border bg-card p-6", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{title}</span>
        {Icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        )}
      </div>
      <div className="mt-3">
        <span className="text-3xl font-bold tracking-tight text-foreground">{formattedValue()}</span>
      </div>
      {trend !== undefined && (
        <div className="mt-2 flex items-center gap-1.5">
          <TrendIcon className={cn("h-4 w-4", trendColor)} />
          <span className={cn("text-sm font-medium", trendColor)}>
            {trend > 0 ? "+" : ""}
            {trend}%
          </span>
          <span className="text-xs text-muted-foreground">{trendLabel}</span>
        </div>
      )}
    </div>
  )
}
