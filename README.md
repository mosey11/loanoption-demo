# PSI Engine - LoanOptions.ai Data Intelligence Platform

A complete analytics and data-ops foundation for a modern lending startup. Built with Next.js, PostgreSQL, and Python.

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui, Recharts
- **Backend**: Next.js API Routes, PostgreSQL 15+
- **ETL**: Python 3.10+, Pandas, NumPy
- **BI**: Custom dashboards (can integrate with Metabase/PowerBI)

---

## Quick Start (Local Development)

### Prerequisites

- Node.js 18+
- PostgreSQL 15+ (or Docker)
- Python 3.10+ (for ETL scripts)
- pnpm (recommended) or npm

### 1. Clone & Install Dependencies

\`\`\`bash
# Clone the project (or download ZIP from v0)
cd psi-engine

# Install Node.js dependencies
pnpm install
# or
npm install
\`\`\`

### 2. Database Setup

**Option A: Using Docker (Recommended)**

\`\`\`bash
# Start PostgreSQL container
docker run -d \
  --name psi-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=loanoptions \
  -p 5432:5432 \
  postgres:15

# Wait a few seconds for startup, then run migrations
docker exec -i psi-postgres psql -U postgres -d loanoptions < scripts/001-create-schema.sql
docker exec -i psi-postgres psql -U postgres -d loanoptions < scripts/002-create-analytics-views.sql
docker exec -i psi-postgres psql -U postgres -d loanoptions < scripts/003-seed-data.sql
\`\`\`

**Option B: Local PostgreSQL**

\`\`\`bash
# Create database
createdb loanoptions

# Run migrations
psql -d loanoptions -f scripts/001-create-schema.sql
psql -d loanoptions -f scripts/002-create-analytics-views.sql
psql -d loanoptions -f scripts/003-seed-data.sql
\`\`\`

### 3. Environment Variables

Create a `.env.local` file in the project root:

\`\`\`env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/loanoptions

# Optional: Enable live database queries (set to "true" to use real DB)
USE_LIVE_DATABASE=false
\`\`\`

### 4. Start the Application

\`\`\`bash
pnpm dev
# or
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

---

## Python ETL Pipeline

### Setup Python Environment

\`\`\`bash
# Create virtual environment
python -m venv venv

# Activate it
source venv/bin/activate  # macOS/Linux
# or
.\venv\Scripts\activate   # Windows

# Install dependencies
pip install -r requirements.txt
\`\`\`

### Run ETL Pipeline

\`\`\`bash
# Test with sample data
python scripts/etl_pipeline.py

# Run full pipeline (requires DATABASE_URL)
python scripts/etl_runner.py --source mongo_export.json

# Run with validation report
python scripts/etl_runner.py --source mongo_export.json --report
\`\`\`

---

## Project Structure

\`\`\`
psi-engine/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── analytics/            # KPIs, metrics, funnel
│   │   ├── brokers/              # Broker performance
│   │   ├── lenders/              # Lender performance
│   │   ├── pipeline/             # ETL job control
│   │   └── predictions/          # Settlement predictions
│   ├── brokers/                  # Broker dashboard page
│   ├── funnel/                   # Funnel analysis page
│   ├── lenders/                  # Lender analytics page
│   ├── pipeline/                 # ETL management page
│   ├── predictions/              # ML predictions page
│   ├── reports/                  # Scheduled reports page
│   └── settings/                 # Configuration page
├── components/
│   ├── dashboard/                # Dashboard components
│   └── ui/                       # shadcn/ui components
├── lib/
│   ├── api.ts                    # Frontend API client
│   ├── db.ts                     # Database connection
│   └── mock-data.ts              # Mock data generators
├── scripts/
│   ├── 001-create-schema.sql     # Database schema
│   ├── 002-create-analytics-views.sql  # Materialized views
│   ├── 003-seed-data.sql         # Sample data
│   ├── etl_pipeline.py           # Core ETL functions
│   └── etl_runner.py             # CLI runner with DB integration
└── requirements.txt              # Python dependencies
\`\`\`

---

## Key Features

### Executive Dashboard
- Real-time KPI cards with trend indicators
- Revenue and application volume charts
- Funnel visualization
- Daily performance tracking

### Lender Analytics
- Approval/settlement rate rankings
- Average processing time
- Revenue per lender
- Product type breakdown

### Broker Performance
- Commission tracking
- Lead-to-settlement conversion
- Volume rankings
- Performance trends

### Funnel Analysis
- Stage-by-stage dropoff rates
- Bottleneck identification
- Historical comparison

### Settlement Prediction (ML Module)
- Probability scoring per application
- Feature importance visualization
- Risk segmentation
- Model confidence metrics

### ETL Pipeline Management
- Job status monitoring
- Manual trigger controls
- Data quality scoring
- Processing statistics

---

## Database Schema Overview

### Core Tables
- `lenders` - Lending partner information
- `brokers` - Broker details and commission rates
- `leads` - Initial customer inquiries
- `applications` - Formal loan applications
- `application_events` - Status change tracking
- `settlements` - Completed loan settlements

### Staging Tables
- `staging_leads` - Raw lead data for ETL
- `staging_applications` - Raw application data for ETL

### Analytics Views (Materialized)
- `mv_lender_performance` - Lender KPIs
- `mv_broker_performance` - Broker KPIs
- `mv_funnel_metrics` - Funnel statistics
- `mv_daily_metrics` - Daily aggregations

---

## Connecting to BI Tools

### Metabase
1. Install Metabase locally or use Docker
2. Add PostgreSQL as a data source
3. Point to `localhost:5432/loanoptions`
4. Use the materialized views for fast queries

### PowerBI
1. Use PostgreSQL connector
2. Import materialized views as tables
3. Build visualizations on top

---

## Environment Variables Reference

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `USE_LIVE_DATABASE` | Use real DB vs mock data | `false` |
| `ETL_BATCH_SIZE` | Records per ETL batch | `100` |
| `LOG_LEVEL` | Logging verbosity | `info` |

---

## Troubleshooting

### Database Connection Issues
\`\`\`bash
# Check if PostgreSQL is running
pg_isready -h localhost -p 5432

# Test connection
psql postgresql://postgres:postgres@localhost:5432/loanoptions -c "SELECT 1"
\`\`\`

### Materialized Views Not Refreshing
\`\`\`sql
-- Manually refresh all views
SELECT refresh_analytics_views();
\`\`\`

### ETL Quality Score Low
- Check `staging_*` tables for `validation_errors` column
- Review field mappings in `etl_pipeline.py`
- Ensure source data has required fields

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

---

## License

MIT
# loanoption-demo
