/**
 * PSI Engine - Database Connection Utility
 *
 * Provides PostgreSQL connection pooling and query execution
 * for production use with the PSI Engine analytics platform.
 */

// Database configuration type
interface DatabaseConfig {
  connectionString: string
  maxConnections?: number
  idleTimeout?: number
}

// Query result type
interface QueryResult<T = Record<string, unknown>> {
  rows: T[]
  rowCount: number
  fields: Array<{ name: string; dataType: string }>
}

/**
 * Check if live database should be used
 */
export function useLiveDatabase(): boolean {
  return process.env.USE_LIVE_DATABASE === "true" && !!process.env.DATABASE_URL
}

/**
 * Get database configuration from environment
 */
export function getDbConfig(): DatabaseConfig {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set")
  }

  return {
    connectionString,
    maxConnections: Number.parseInt(process.env.DB_MAX_CONNECTIONS || "10"),
    idleTimeout: Number.parseInt(process.env.DB_IDLE_TIMEOUT || "30000"),
  }
}

/**
 * Execute a SQL query (placeholder for actual implementation)
 *
 * In production, this would use a library like:
 * - pg (node-postgres)
 * - @vercel/postgres
 * - drizzle-orm
 * - prisma
 *
 * For local development, you would install pg:
 * npm install pg @types/pg
 *
 * Then implement like:
 *
 * import { Pool } from 'pg'
 * const pool = new Pool({ connectionString: process.env.DATABASE_URL })
 * export async function query<T>(sql: string, params?: unknown[]): Promise<QueryResult<T>> {
 *   const result = await pool.query(sql, params)
 *   return { rows: result.rows, rowCount: result.rowCount || 0, fields: result.fields }
 * }
 */
export async function query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<QueryResult<T>> {
  // This is a placeholder that will work with mock data
  // Replace with actual database implementation when ready
  console.log("[DB] Query:", sql.slice(0, 100) + "...")
  console.log("[DB] Params:", params)

  // Return empty result - actual implementation would query PostgreSQL
  return {
    rows: [],
    rowCount: 0,
    fields: [],
  }
}

/**
 * SQL query templates for common analytics operations
 */
export const queries = {
  // KPI queries
  getKPIs: `
    SELECT 
      SUM(applications) as total_applications,
      SUM(approvals) as total_approvals,
      SUM(settlements) as total_settlements,
      SUM(revenue) as total_revenue,
      AVG(avg_settlement_probability) as avg_probability,
      SUM(application_volume) as total_volume
    FROM mv_daily_metrics
    WHERE date >= NOW() - INTERVAL '30 days'
  `,

  getKPITrends: `
    WITH current_period AS (
      SELECT 
        SUM(applications) as applications,
        SUM(approvals) as approvals,
        SUM(settlements) as settlements,
        SUM(revenue) as revenue
      FROM mv_daily_metrics
      WHERE date >= NOW() - INTERVAL '30 days'
    ),
    previous_period AS (
      SELECT 
        SUM(applications) as applications,
        SUM(approvals) as approvals,
        SUM(settlements) as settlements,
        SUM(revenue) as revenue
      FROM mv_daily_metrics
      WHERE date >= NOW() - INTERVAL '60 days'
        AND date < NOW() - INTERVAL '30 days'
    )
    SELECT 
      ROUND(((c.applications - p.applications)::DECIMAL / NULLIF(p.applications, 0)) * 100) as applications_trend,
      ROUND(((c.approvals - p.approvals)::DECIMAL / NULLIF(p.approvals, 0)) * 100) as approvals_trend,
      ROUND(((c.settlements - p.settlements)::DECIMAL / NULLIF(p.settlements, 0)) * 100) as settlements_trend,
      ROUND(((c.revenue - p.revenue)::DECIMAL / NULLIF(p.revenue, 0)) * 100) as revenue_trend
    FROM current_period c, previous_period p
  `,

  // Daily metrics
  getDailyMetrics: (days: number) => `
    SELECT 
      date::text,
      applications,
      approvals,
      settlements,
      declines,
      revenue,
      application_volume as volume
    FROM mv_daily_metrics
    WHERE date >= NOW() - INTERVAL '${days} days'
    ORDER BY date ASC
  `,

  // Lender performance
  getLenderPerformance: `
    SELECT 
      lender_id as id,
      lender_name as name,
      lender_code as code,
      total_applications as "totalApplications",
      approved_count as "approvedCount",
      settled_count as "settledCount",
      declined_count as "declinedCount",
      COALESCE(approval_rate, 0) as "approvalRate",
      COALESCE(settlement_rate, 0) as "settlementRate",
      COALESCE(avg_approval_days, 0) as "avgApprovalDays",
      COALESCE(total_revenue, 0) as "totalRevenue",
      COALESCE(total_loan_volume, 0) as "totalVolume"
    FROM mv_lender_performance
    ORDER BY settlement_rate DESC NULLS LAST
  `,

  // Broker performance
  getBrokerPerformance: `
    SELECT 
      broker_id as id,
      broker_name as name,
      broker_email as email,
      total_leads as "totalLeads",
      converted_leads as "convertedLeads",
      total_applications as "totalApplications",
      settled_applications as "settledApplications",
      COALESCE(lead_to_app_rate, 0) as "leadToAppRate",
      COALESCE(app_to_settlement_rate, 0) as "appToSettlementRate",
      COALESCE(total_commission, 0) as "totalCommission",
      COALESCE(total_loan_volume, 0) as "totalVolume"
    FROM mv_broker_performance
    ORDER BY total_commission DESC NULLS LAST
  `,

  // Funnel metrics
  getFunnelMetrics: `
    WITH stage_totals AS (
      SELECT 
        SUM(intake_count) as intake,
        SUM(documentation_count) as documentation,
        SUM(assessment_count) as assessment,
        SUM(approval_count) as approval,
        SUM(settlement_count) as settlement
      FROM mv_funnel_metrics
      WHERE date >= NOW() - INTERVAL '30 days'
    )
    SELECT 
      'Intake' as stage, intake as count, 100 as percentage, 0 as dropoff
    FROM stage_totals
    UNION ALL
    SELECT 
      'Documentation', documentation, 
      ROUND((documentation::DECIMAL / NULLIF(intake, 0)) * 100),
      ROUND(((intake - documentation)::DECIMAL / NULLIF(intake, 0)) * 100)
    FROM stage_totals
    UNION ALL
    SELECT 
      'Assessment', assessment,
      ROUND((assessment::DECIMAL / NULLIF(intake, 0)) * 100),
      ROUND(((documentation - assessment)::DECIMAL / NULLIF(documentation, 0)) * 100)
    FROM stage_totals
    UNION ALL
    SELECT 
      'Approval', approval,
      ROUND((approval::DECIMAL / NULLIF(intake, 0)) * 100),
      ROUND(((assessment - approval)::DECIMAL / NULLIF(assessment, 0)) * 100)
    FROM stage_totals
    UNION ALL
    SELECT 
      'Settlement', settlement,
      ROUND((settlement::DECIMAL / NULLIF(intake, 0)) * 100),
      ROUND(((approval - settlement)::DECIMAL / NULLIF(approval, 0)) * 100)
    FROM stage_totals
  `,

  // Settlement predictions
  getApplicationsForPrediction: `
    SELECT 
      id,
      borrower_name,
      loan_amount,
      loan_type,
      credit_score,
      lvr,
      status,
      stage,
      settlement_probability,
      CASE 
        WHEN settlement_probability >= 0.65 THEN 'low'
        WHEN settlement_probability >= 0.40 THEN 'medium'
        ELSE 'high'
      END as risk_segment
    FROM applications
    WHERE status NOT IN ('settled', 'declined', 'withdrawn')
    ORDER BY submitted_at DESC
    LIMIT $1
  `,

  // Refresh materialized views
  refreshViews: `SELECT refresh_analytics_views()`,
}

/**
 * Helper to format currency values
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

/**
 * Helper to format percentage values
 */
export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`
}
