"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, ChevronRight } from "lucide-react"
import type { LenderPerformance } from "@/lib/mock-data"

interface LenderTableProps {
  data: LenderPerformance[]
  showAll?: boolean
}

export function LenderTable({ data, showAll = false }: LenderTableProps) {
  const [sortBy, setSortBy] = useState<keyof LenderPerformance>("settlementRate")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")

  const sortedData = [...data].sort((a, b) => {
    const aVal = a[sortBy]
    const bVal = b[sortBy]
    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDir === "asc" ? aVal - bVal : bVal - aVal
    }
    return 0
  })

  const displayData = showAll ? sortedData : sortedData.slice(0, 5)

  const handleSort = (key: keyof LenderPerformance) => {
    if (sortBy === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc")
    } else {
      setSortBy(key)
      setSortDir("desc")
    }
  }

  const getRateBadge = (rate: number) => {
    if (rate >= 75) return <Badge className="bg-green-500/20 text-green-500">{rate}%</Badge>
    if (rate >= 50) return <Badge className="bg-yellow-500/20 text-yellow-500">{rate}%</Badge>
    return <Badge className="bg-red-500/20 text-red-500">{rate}%</Badge>
  }

  return (
    <div className="rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="text-muted-foreground">Lender</TableHead>
            <TableHead className="text-muted-foreground">
              <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleSort("totalApplications")}>
                Applications
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead className="text-muted-foreground">
              <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleSort("approvalRate")}>
                Approval Rate
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead className="text-muted-foreground">
              <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleSort("settlementRate")}>
                Settlement Rate
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead className="text-muted-foreground">
              <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleSort("avgApprovalDays")}>
                Avg Days
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead className="text-right text-muted-foreground">Revenue</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {displayData.map((lender, index) => (
            <TableRow key={lender.id} className="group">
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-xs font-bold text-muted-foreground">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{lender.name}</p>
                    <p className="text-xs text-muted-foreground">{lender.code}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="font-medium text-foreground">{lender.totalApplications.toLocaleString()}</TableCell>
              <TableCell>{getRateBadge(lender.approvalRate)}</TableCell>
              <TableCell>{getRateBadge(lender.settlementRate)}</TableCell>
              <TableCell className="text-foreground">{lender.avgApprovalDays} days</TableCell>
              <TableCell className="text-right font-medium text-foreground">
                ${(lender.totalRevenue / 1000).toFixed(0)}k
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
