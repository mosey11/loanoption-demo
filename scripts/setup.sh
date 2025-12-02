#!/bin/bash

# PSI Engine - Quick Setup Script
# Run with: chmod +x scripts/setup.sh && ./scripts/setup.sh

set -e

echo "=================================================="
echo "       PSI Engine - Local Development Setup       "
echo "=================================================="
echo ""

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed"
    echo "Please install Node.js 18+ from https://nodejs.org"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "Error: Node.js 18+ is required (found v$NODE_VERSION)"
    exit 1
fi
echo "✓ Node.js $(node -v) found"

# Check for npm/pnpm
if command -v pnpm &> /dev/null; then
    PKG_MANAGER="pnpm"
elif command -v npm &> /dev/null; then
    PKG_MANAGER="npm"
else
    echo "Error: npm or pnpm is required"
    exit 1
fi
echo "✓ Using $PKG_MANAGER"

# Install dependencies
echo ""
echo "Installing Node.js dependencies..."
$PKG_MANAGER install

# Check for Python (optional)
echo ""
if command -v python3 &> /dev/null; then
    echo "✓ Python3 found: $(python3 --version)"
    echo ""
    echo "Setting up Python virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    echo "✓ Python dependencies installed"
else
    echo "⚠ Python3 not found - ETL scripts will not be available"
fi

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
    echo ""
    echo "Creating .env.local from template..."
    cp .env.example .env.local
    echo "✓ Created .env.local - update with your database credentials"
fi

# Check for Docker (for database)
echo ""
if command -v docker &> /dev/null; then
    echo "✓ Docker found"
    echo ""
    echo "Would you like to start PostgreSQL with Docker? (y/n)"
    read -r START_POSTGRES
    if [ "$START_POSTGRES" = "y" ]; then
        echo "Starting PostgreSQL container..."
        docker run -d \
            --name psi-postgres \
            -e POSTGRES_USER=postgres \
            -e POSTGRES_PASSWORD=postgres \
            -e POSTGRES_DB=loanoptions \
            -p 5432:5432 \
            postgres:15 || echo "Container may already exist"
        
        echo "Waiting for PostgreSQL to start..."
        sleep 5
        
        echo "Running database migrations..."
        docker exec -i psi-postgres psql -U postgres -d loanoptions < scripts/001-create-schema.sql
        docker exec -i psi-postgres psql -U postgres -d loanoptions < scripts/002-create-analytics-views.sql
        docker exec -i psi-postgres psql -U postgres -d loanoptions < scripts/003-seed-data.sql
        
        echo "✓ Database setup complete"
    fi
else
    echo "⚠ Docker not found - you'll need to set up PostgreSQL manually"
fi

echo ""
echo "=================================================="
echo "                 Setup Complete!                  "
echo "=================================================="
echo ""
echo "Next steps:"
echo "  1. Update .env.local with your database credentials (if using live DB)"
echo "  2. Run the development server:"
echo "     $PKG_MANAGER run dev"
echo "  3. Open http://localhost:3000"
echo ""
echo "Optional:"
echo "  - Run ETL pipeline: python scripts/etl_runner.py --test"
echo "  - View database: psql \$DATABASE_URL"
echo ""
