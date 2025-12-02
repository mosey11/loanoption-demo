"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ArrowUpDown, ChevronRight } from "lucide-react"
import type { BrokerPerformance } from "@/lib/mock-data"

interface BrokerTableProps {
  data: BrokerPerformance[]
  showAll?: boolean
}

export function BrokerTable({ data, showAll = false }: BrokerTableProps) {
  const [sortBy, setSortBy] = useState<keyof BrokerPerformance>("totalCommission")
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

  const handleSort = (key: keyof BrokerPerformance) => {
    if (sortBy === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc")
    } else {
      setSortBy(key)
      setSortDir("desc")
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  return (
    <div className="rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="text-muted-foreground">Broker</TableHead>
            <TableHead className="text-muted-foreground">
              <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleSort("totalLeads")}>
                Leads
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead className="text-muted-foreground">
              <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleSort("settledApplications")}>
                Settlements
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead className="text-muted-foreground">
              <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleSort("appToSettlementRate")}>
                Conversion
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead className="text-right text-muted-foreground">
              <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleSort("totalCommission")}>
                Commission
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {displayData.map((broker) => (
            <TableRow key={broker.id} className="group">
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/20 text-xs text-primary">
                      {getInitials(broker.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-foreground">{broker.name}</p>
                    <p className="text-xs text-muted-foreground">{broker.email}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="text-foreground">{broker.totalLeads}</div>
                <div className="text-xs text-muted-foreground">{broker.leadToAppRate}% converted</div>
              </TableCell>
              <TableCell className="font-medium text-foreground">{broker.settledApplications}</TableCell>
              <TableCell>
                <Badge
                  className={
                    broker.appToSettlementRate >= 40
                      ? "bg-green-500/20 text-green-500"
                      : broker.appToSettlementRate >= 25
                        ? "bg-yellow-500/20 text-yellow-500"
                        : "bg-red-500/20 text-red-500"
                  }
                >
                  {broker.appToSettlementRate}%
                </Badge>
              </TableCell>
              <TableCell className="text-right font-medium text-foreground">
                ${(broker.totalCommission / 1000).toFixed(0)}k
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
