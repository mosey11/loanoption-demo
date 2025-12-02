-- PSI Engine - LoanOptions.ai Data Intelligence Platform
-- Database Schema v1.0
-- This script creates the canonical data model for the lending platform

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- CORE TABLES
-- =====================================================

-- Lenders table - stores all lending partners
CREATE TABLE IF NOT EXISTS lenders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    product_types TEXT[] DEFAULT '{}',
    avg_approval_days DECIMAL(5,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Brokers table - stores all broker information
CREATE TABLE IF NOT EXISTS brokers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    license_number VARCHAR(100),
    commission_rate DECIMAL(5,4) DEFAULT 0.0100,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Leads table - initial customer inquiries
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_id VARCHAR(255), -- Original Mongo _id for mapping
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    loan_amount DECIMAL(15,2),
    loan_purpose VARCHAR(100),
    source VARCHAR(100),
    broker_id UUID REFERENCES brokers(id),
    status VARCHAR(50) DEFAULT 'new',
    quality_score DECIMAL(3,2), -- 0.00 to 1.00
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Applications table - formal loan applications
CREATE TABLE IF NOT EXISTS applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_id VARCHAR(255), -- Original Mongo _id
    lead_id UUID REFERENCES leads(id),
    broker_id UUID REFERENCES brokers(id),
    lender_id UUID REFERENCES lenders(id),
    
    -- Borrower details
    borrower_name VARCHAR(255) NOT NULL,
    borrower_email VARCHAR(255),
    borrower_phone VARCHAR(50),
    
    -- Loan details
    loan_amount DECIMAL(15,2) NOT NULL,
    loan_term_months INTEGER,
    interest_rate DECIMAL(5,4),
    loan_type VARCHAR(50), -- 'personal', 'business', 'mortgage', 'auto'
    loan_purpose VARCHAR(100),
    
    -- Property details (if applicable)
    property_value DECIMAL(15,2),
    property_address TEXT,
    lvr DECIMAL(5,4), -- Loan to Value Ratio
    
    -- Status tracking
    status VARCHAR(50) DEFAULT 'submitted',
    stage VARCHAR(50) DEFAULT 'intake',
    
    -- Scoring
    credit_score INTEGER,
    risk_score DECIMAL(3,2),
    settlement_probability DECIMAL(3,2),
    
    -- Timestamps
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_at TIMESTAMP WITH TIME ZONE,
    settled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Application Events table - tracks all status changes
CREATE TABLE IF NOT EXISTS application_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    from_status VARCHAR(50),
    to_status VARCHAR(50),
    from_stage VARCHAR(50),
    to_stage VARCHAR(50),
    notes TEXT,
    created_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Settlements table - completed loan settlements
CREATE TABLE IF NOT EXISTS settlements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID REFERENCES applications(id) UNIQUE,
    lender_id UUID REFERENCES lenders(id),
    broker_id UUID REFERENCES brokers(id),
    
    -- Settlement details
    final_amount DECIMAL(15,2) NOT NULL,
    commission_amount DECIMAL(15,2),
    settlement_date DATE NOT NULL,
    
    -- Revenue tracking
    upfront_commission DECIMAL(15,2),
    trail_commission DECIMAL(15,2),
    total_revenue DECIMAL(15,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- STAGING TABLES (for ETL pipeline)
-- =====================================================

CREATE TABLE IF NOT EXISTS staging_leads (
    id SERIAL PRIMARY KEY,
    raw_data JSONB NOT NULL,
    source_system VARCHAR(50) DEFAULT 'mongo',
    processed BOOLEAN DEFAULT false,
    quality_score DECIMAL(3,2),
    validation_errors TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS staging_applications (
    id SERIAL PRIMARY KEY,
    raw_data JSONB NOT NULL,
    source_system VARCHAR(50) DEFAULT 'mongo',
    processed BOOLEAN DEFAULT false,
    quality_score DECIMAL(3,2),
    validation_errors TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_leads_broker ON leads(broker_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at);

CREATE INDEX IF NOT EXISTS idx_applications_lead ON applications(lead_id);
CREATE INDEX IF NOT EXISTS idx_applications_broker ON applications(broker_id);
CREATE INDEX IF NOT EXISTS idx_applications_lender ON applications(lender_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_stage ON applications(stage);
CREATE INDEX IF NOT EXISTS idx_applications_submitted ON applications(submitted_at);

CREATE INDEX IF NOT EXISTS idx_events_application ON application_events(application_id);
CREATE INDEX IF NOT EXISTS idx_events_type ON application_events(event_type);
CREATE INDEX IF NOT EXISTS idx_events_created ON application_events(created_at);

CREATE INDEX IF NOT EXISTS idx_settlements_application ON settlements(application_id);
CREATE INDEX IF NOT EXISTS idx_settlements_lender ON settlements(lender_id);
CREATE INDEX IF NOT EXISTS idx_settlements_broker ON settlements(broker_id);
CREATE INDEX IF NOT EXISTS idx_settlements_date ON settlements(settlement_date);
