-- PSI Engine - Analytics Views
-- Materialized views for fast dashboard queries

-- =====================================================
-- LENDER PERFORMANCE VIEW
-- =====================================================

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_lender_performance AS
SELECT 
    l.id AS lender_id,
    l.name AS lender_name,
    l.code AS lender_code,
    COUNT(DISTINCT a.id) AS total_applications,
    COUNT(DISTINCT CASE WHEN a.status = 'approved' THEN a.id END) AS approved_count,
    COUNT(DISTINCT CASE WHEN a.status = 'declined' THEN a.id END) AS declined_count,
    COUNT(DISTINCT CASE WHEN a.status = 'settled' THEN a.id END) AS settled_count,
    
    -- Conversion rates
    ROUND(
        COUNT(DISTINCT CASE WHEN a.status = 'approved' THEN a.id END)::DECIMAL / 
        NULLIF(COUNT(DISTINCT a.id), 0) * 100, 2
    ) AS approval_rate,
    ROUND(
        COUNT(DISTINCT CASE WHEN a.status = 'settled' THEN a.id END)::DECIMAL / 
        NULLIF(COUNT(DISTINCT CASE WHEN a.status = 'approved' THEN a.id END), 0) * 100, 2
    ) AS settlement_rate,
    
    -- Timing metrics
    ROUND(AVG(
        EXTRACT(EPOCH FROM (a.approved_at - a.submitted_at)) / 86400
    )::DECIMAL, 1) AS avg_approval_days,
    
    -- Revenue
    COALESCE(SUM(s.total_revenue), 0) AS total_revenue,
    COALESCE(AVG(s.total_revenue), 0) AS avg_revenue_per_settlement,
    
    -- Volume
    COALESCE(SUM(a.loan_amount), 0) AS total_loan_volume,
    COALESCE(AVG(a.loan_amount), 0) AS avg_loan_amount

FROM lenders l
LEFT JOIN applications a ON l.id = a.lender_id
LEFT JOIN settlements s ON a.id = s.application_id
GROUP BY l.id, l.name, l.code;

-- =====================================================
-- BROKER PERFORMANCE VIEW
-- =====================================================

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_broker_performance AS
SELECT 
    b.id AS broker_id,
    b.name AS broker_name,
    b.email AS broker_email,
    b.commission_rate,
    
    -- Lead metrics
    COUNT(DISTINCT ld.id) AS total_leads,
    COUNT(DISTINCT CASE WHEN ld.status = 'converted' THEN ld.id END) AS converted_leads,
    
    -- Application metrics
    COUNT(DISTINCT a.id) AS total_applications,
    COUNT(DISTINCT CASE WHEN a.status = 'approved' THEN a.id END) AS approved_applications,
    COUNT(DISTINCT CASE WHEN a.status = 'settled' THEN a.id END) AS settled_applications,
    
    -- Conversion rates
    ROUND(
        COUNT(DISTINCT a.id)::DECIMAL / 
        NULLIF(COUNT(DISTINCT ld.id), 0) * 100, 2
    ) AS lead_to_app_rate,
    ROUND(
        COUNT(DISTINCT CASE WHEN a.status = 'settled' THEN a.id END)::DECIMAL / 
        NULLIF(COUNT(DISTINCT a.id), 0) * 100, 2
    ) AS app_to_settlement_rate,
    
    -- Revenue
    COALESCE(SUM(s.commission_amount), 0) AS total_commission,
    COALESCE(SUM(s.total_revenue), 0) AS total_revenue_generated,
    
    -- Volume
    COALESCE(SUM(a.loan_amount), 0) AS total_loan_volume

FROM brokers b
LEFT JOIN leads ld ON b.id = ld.broker_id
LEFT JOIN applications a ON b.id = a.broker_id
LEFT JOIN settlements s ON a.id = s.application_id
GROUP BY b.id, b.name, b.email, b.commission_rate;

-- =====================================================
-- FUNNEL METRICS VIEW
-- =====================================================

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_funnel_metrics AS
WITH stage_counts AS (
    SELECT 
        DATE_TRUNC('day', submitted_at) AS date,
        stage,
        status,
        COUNT(*) AS count,
        SUM(loan_amount) AS volume
    FROM applications
    WHERE submitted_at >= NOW() - INTERVAL '90 days'
    GROUP BY DATE_TRUNC('day', submitted_at), stage, status
)
SELECT 
    date,
    SUM(CASE WHEN stage = 'intake' THEN count ELSE 0 END) AS intake_count,
    SUM(CASE WHEN stage = 'documentation' THEN count ELSE 0 END) AS documentation_count,
    SUM(CASE WHEN stage = 'assessment' THEN count ELSE 0 END) AS assessment_count,
    SUM(CASE WHEN stage = 'approval' THEN count ELSE 0 END) AS approval_count,
    SUM(CASE WHEN stage = 'settlement' THEN count ELSE 0 END) AS settlement_count,
    SUM(CASE WHEN status = 'declined' THEN count ELSE 0 END) AS declined_count,
    SUM(CASE WHEN status = 'withdrawn' THEN count ELSE 0 END) AS withdrawn_count,
    SUM(volume) AS total_volume
FROM stage_counts
GROUP BY date
ORDER BY date DESC;

-- =====================================================
-- DAILY METRICS VIEW
-- =====================================================

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_daily_metrics AS
SELECT 
    DATE_TRUNC('day', a.submitted_at) AS date,
    COUNT(DISTINCT a.id) AS applications,
    COUNT(DISTINCT CASE WHEN a.status = 'approved' THEN a.id END) AS approvals,
    COUNT(DISTINCT CASE WHEN a.status = 'settled' THEN a.id END) AS settlements,
    COUNT(DISTINCT CASE WHEN a.status = 'declined' THEN a.id END) AS declines,
    SUM(a.loan_amount) AS application_volume,
    COALESCE(SUM(s.total_revenue), 0) AS revenue,
    AVG(a.settlement_probability) AS avg_settlement_probability
FROM applications a
LEFT JOIN settlements s ON a.id = s.application_id
WHERE a.submitted_at >= NOW() - INTERVAL '365 days'
GROUP BY DATE_TRUNC('day', a.submitted_at)
ORDER BY date DESC;

-- =====================================================
-- REFRESH FUNCTION
-- =====================================================

CREATE OR REPLACE FUNCTION refresh_analytics_views()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_lender_performance;
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_broker_performance;
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_funnel_metrics;
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_metrics;
END;
$$ LANGUAGE plpgsql;
