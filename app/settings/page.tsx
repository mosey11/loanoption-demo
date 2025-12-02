"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Database, Bell, Shield, Key, RefreshCw, CheckCircle } from "lucide-react"

export default function SettingsPage() {
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [slackAlerts, setSlackAlerts] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64">
        <Header title="Settings" description="Configure your PSI Engine preferences and integrations" />

        <div className="p-6">
          <Tabs defaultValue="general" className="space-y-6">
            <TabsList>
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="database">Database</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="api">API Keys</TabsTrigger>
            </TabsList>

            <TabsContent value="general">
              <div className="grid gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base font-medium">Dashboard Preferences</CardTitle>
                    <CardDescription>Customize your dashboard experience</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-foreground">Auto-refresh data</Label>
                        <p className="text-sm text-muted-foreground">
                          Automatically refresh dashboard data every 5 minutes
                        </p>
                      </div>
                      <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-foreground">Default date range</Label>
                        <p className="text-sm text-muted-foreground">Set the default time period for analytics</p>
                      </div>
                      <select className="rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground">
                        <option>Last 7 days</option>
                        <option>Last 30 days</option>
                        <option>Last 90 days</option>
                        <option>This month</option>
                        <option>This quarter</option>
                      </select>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base font-medium">Organization</CardTitle>
                    <CardDescription>Your organization details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="org-name">Organization Name</Label>
                      <Input id="org-name" defaultValue="LoanOptions.ai" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <select
                        id="timezone"
                        className="rounded-md border border-border bg-secondary px-3 py-2 text-sm text-foreground"
                      >
                        <option>Australia/Sydney (UTC+11)</option>
                        <option>Australia/Melbourne (UTC+11)</option>
                        <option>Australia/Brisbane (UTC+10)</option>
                        <option>Australia/Perth (UTC+8)</option>
                      </select>
                    </div>
                    <Button>Save Changes</Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="database">
              <div className="grid gap-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base font-medium">PostgreSQL Connection</CardTitle>
                        <CardDescription>Primary database for analytics</CardDescription>
                      </div>
                      <Badge className="bg-green-500/20 text-green-500">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Connected
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="db-host">Host</Label>
                      <Input id="db-host" defaultValue="db.loanoptions.ai" disabled />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="db-port">Port</Label>
                        <Input id="db-port" defaultValue="5432" disabled />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="db-name">Database</Label>
                        <Input id="db-name" defaultValue="psi_engine" disabled />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Test Connection
                      </Button>
                      <Button variant="outline">View Schema</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base font-medium">Materialized Views</CardTitle>
                    <CardDescription>Analytics view refresh settings</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { name: "mv_lender_performance", lastRefresh: "2 hours ago" },
                        { name: "mv_broker_performance", lastRefresh: "2 hours ago" },
                        { name: "mv_funnel_metrics", lastRefresh: "1 hour ago" },
                        { name: "mv_daily_metrics", lastRefresh: "30 minutes ago" },
                      ].map((view) => (
                        <div
                          key={view.name}
                          className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-3"
                        >
                          <div className="flex items-center gap-3">
                            <Database className="h-4 w-4 text-muted-foreground" />
                            <span className="font-mono text-sm text-foreground">{view.name}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">Last refresh: {view.lastRefresh}</span>
                        </div>
                      ))}
                    </div>
                    <Button className="mt-4">
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Refresh All Views
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-medium">Alert Preferences</CardTitle>
                  <CardDescription>Configure how you receive notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Bell className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <Label className="text-foreground">Email Alerts</Label>
                        <p className="text-sm text-muted-foreground">
                          Receive daily summaries and critical alerts via email
                        </p>
                      </div>
                    </div>
                    <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Bell className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <Label className="text-foreground">Slack Integration</Label>
                        <p className="text-sm text-muted-foreground">Send alerts to your Slack workspace</p>
                      </div>
                    </div>
                    <Switch checked={slackAlerts} onCheckedChange={setSlackAlerts} />
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 p-4">
                    <p className="text-sm font-medium text-foreground">Alert Triggers</p>
                    <div className="mt-3 space-y-2">
                      {[
                        "Pipeline job failure",
                        "Data quality score drops below 80%",
                        "Settlement rate drops by more than 10%",
                        "Daily applications exceed threshold",
                      ].map((trigger) => (
                        <div key={trigger} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm text-muted-foreground">{trigger}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="api">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-medium">API Access</CardTitle>
                  <CardDescription>Manage API keys for external integrations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg border border-border bg-secondary/30 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Key className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-foreground">Production API Key</p>
                          <p className="font-mono text-xs text-muted-foreground">psi_live_••••••••••••••••</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-green-500/20 text-green-500">Active</Badge>
                        <Button variant="outline" size="sm">
                          Reveal
                        </Button>
                        <Button variant="outline" size="sm">
                          Regenerate
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Key className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-foreground">Development API Key</p>
                          <p className="font-mono text-xs text-muted-foreground">psi_test_••••••••••••••••</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Test Mode</Badge>
                        <Button variant="outline" size="sm">
                          Reveal
                        </Button>
                        <Button variant="outline" size="sm">
                          Regenerate
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg border border-dashed border-border p-4 text-center">
                    <Shield className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">
                      API keys provide full access to the PSI Engine API. Keep them secure.
                    </p>
                    <Button className="mt-4 bg-transparent" variant="outline">
                      <Key className="mr-2 h-4 w-4" />
                      Create New API Key
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
