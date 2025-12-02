#!/usr/bin/env python3
"""
PSI Engine - ETL Pipeline Runner
================================

Complete ETL pipeline with PostgreSQL integration for
migrating MongoDB data to the PSI Engine analytics platform.

Usage:
    python etl_runner.py --source mongo_export.json
    python etl_runner.py --source mongo_export.json --report
    python etl_runner.py --test

Environment Variables:
    DATABASE_URL: postgresql://postgres:postgres@localhost:5432/loanoptions
    ETL_BATCH_SIZE: Records per batch (default: 100)
    LOG_LEVEL: Logging level (default: INFO)
"""

import os
import sys
import json
import logging
import argparse
from datetime import datetime
from typing import Any
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent))

from etl_pipeline import (
    validate_lead,
    validate_application,
    process_mongo_export,
    clean_string,
    clean_email,
    clean_phone,
    clean_amount,
    clean_date,
)

# Optional imports - gracefully handle if not installed
try:
    import psycopg2
    from psycopg2.extras import execute_values
    HAS_PSYCOPG2 = True
except ImportError:
    HAS_PSYCOPG2 = False
    print("Warning: psycopg2 not installed. Database operations will be skipped.")
    print("Install with: pip install psycopg2-binary")

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# Configure logging
logging.basicConfig(
    level=getattr(logging, os.getenv('LOG_LEVEL', 'INFO')),
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class ETLRunner:
    """Main ETL pipeline runner with database integration."""
    
    def __init__(self, database_url: str | None = None):
        self.database_url = database_url or os.getenv('DATABASE_URL')
        self.batch_size = int(os.getenv('ETL_BATCH_SIZE', '100'))
        self.conn = None
        self.stats = {
            'leads_processed': 0,
            'leads_inserted': 0,
            'leads_errors': 0,
            'applications_processed': 0,
            'applications_inserted': 0,
            'applications_errors': 0,
            'start_time': None,
            'end_time': None,
        }
    
    def connect(self) -> bool:
        """Establish database connection."""
        if not HAS_PSYCOPG2:
            logger.warning("psycopg2 not available - running in dry-run mode")
            return False
            
        if not self.database_url:
            logger.warning("DATABASE_URL not set - running in dry-run mode")
            return False
        
        try:
            self.conn = psycopg2.connect(self.database_url)
            logger.info("Connected to PostgreSQL database")
            return True
        except Exception as e:
            logger.error(f"Failed to connect to database: {e}")
            return False
    
    def disconnect(self):
        """Close database connection."""
        if self.conn:
            self.conn.close()
            self.conn = None
            logger.info("Disconnected from database")
    
    def insert_staging_lead(self, raw_data: dict, quality_score: float, errors: list[str]) -> bool:
        """Insert a lead into the staging table."""
        if not self.conn:
            return False
            
        try:
            with self.conn.cursor() as cur:
                cur.execute("""
                    INSERT INTO staging_leads (raw_data, quality_score, validation_errors)
                    VALUES (%s, %s, %s)
                """, (json.dumps(raw_data), quality_score, errors))
            return True
        except Exception as e:
            logger.error(f"Failed to insert staging lead: {e}")
            return False
    
    def insert_staging_application(self, raw_data: dict, quality_score: float, errors: list[str]) -> bool:
        """Insert an application into the staging table."""
        if not self.conn:
            return False
            
        try:
            with self.conn.cursor() as cur:
                cur.execute("""
                    INSERT INTO staging_applications (raw_data, quality_score, validation_errors)
                    VALUES (%s, %s, %s)
                """, (json.dumps(raw_data), quality_score, errors))
            return True
        except Exception as e:
            logger.error(f"Failed to insert staging application: {e}")
            return False
    
    def process_staging_to_production(self) -> dict:
        """Move validated records from staging to production tables."""
        if not self.conn:
            return {'leads': 0, 'applications': 0}
        
        results = {'leads': 0, 'applications': 0}
        
        try:
            with self.conn.cursor() as cur:
                # Process staging leads
                cur.execute("""
                    INSERT INTO leads (
                        external_id, first_name, last_name, email, phone,
                        loan_amount, loan_purpose, source, status, quality_score
                    )
                    SELECT 
                        raw_data->>'external_id',
                        raw_data->>'first_name',
                        raw_data->>'last_name',
                        raw_data->>'email',
                        raw_data->>'phone',
                        (raw_data->>'loan_amount')::decimal,
                        raw_data->>'loan_purpose',
                        raw_data->>'source',
                        COALESCE(raw_data->>'status', 'new'),
                        quality_score
                    FROM staging_leads
                    WHERE processed = false AND quality_score >= 0.5
                    ON CONFLICT DO NOTHING
                    RETURNING id
                """)
                results['leads'] = cur.rowcount
                
                # Mark as processed
                cur.execute("""
                    UPDATE staging_leads SET processed = true
                    WHERE processed = false AND quality_score >= 0.5
                """)
                
                # Process staging applications
                cur.execute("""
                    INSERT INTO applications (
                        external_id, borrower_name, borrower_email, borrower_phone,
                        loan_amount, loan_term_months, interest_rate, loan_type,
                        loan_purpose, property_value, lvr, status, stage,
                        credit_score, settlement_probability
                    )
                    SELECT 
                        raw_data->>'external_id',
                        raw_data->>'borrower_name',
                        raw_data->>'borrower_email',
                        raw_data->>'borrower_phone',
                        (raw_data->>'loan_amount')::decimal,
                        (raw_data->>'loan_term_months')::integer,
                        (raw_data->>'interest_rate')::decimal,
                        raw_data->>'loan_type',
                        raw_data->>'loan_purpose',
                        (raw_data->>'property_value')::decimal,
                        (raw_data->>'lvr')::decimal,
                        COALESCE(raw_data->>'status', 'submitted'),
                        COALESCE(raw_data->>'stage', 'intake'),
                        (raw_data->>'credit_score')::integer,
                        quality_score
                    FROM staging_applications
                    WHERE processed = false AND quality_score >= 0.5
                    ON CONFLICT DO NOTHING
                    RETURNING id
                """)
                results['applications'] = cur.rowcount
                
                # Mark as processed
                cur.execute("""
                    UPDATE staging_applications SET processed = true
                    WHERE processed = false AND quality_score >= 0.5
                """)
                
                self.conn.commit()
                
        except Exception as e:
            logger.error(f"Failed to process staging data: {e}")
            self.conn.rollback()
        
        return results
    
    def refresh_materialized_views(self):
        """Refresh all analytics materialized views."""
        if not self.conn:
            return
            
        try:
            with self.conn.cursor() as cur:
                cur.execute("SELECT refresh_analytics_views()")
            self.conn.commit()
            logger.info("Materialized views refreshed")
        except Exception as e:
            logger.error(f"Failed to refresh views: {e}")
    
    def run(self, source_file: str, generate_report: bool = False) -> dict:
        """
        Run the complete ETL pipeline.
        
        Args:
            source_file: Path to MongoDB JSON export file
            generate_report: Whether to generate detailed report
            
        Returns:
            Dictionary with pipeline statistics
        """
        self.stats['start_time'] = datetime.now()
        logger.info(f"Starting ETL pipeline for {source_file}")
        
        # Load source data
        try:
            with open(source_file, 'r') as f:
                data = json.load(f)
        except FileNotFoundError:
            logger.error(f"Source file not found: {source_file}")
            return self.stats
        except json.JSONDecodeError as e:
            logger.error(f"Invalid JSON in source file: {e}")
            return self.stats
        
        # Extract leads and applications
        leads = data.get('leads', [])
        applications = data.get('applications', [])
        
        logger.info(f"Found {len(leads)} leads and {len(applications)} applications")
        
        # Connect to database
        db_connected = self.connect()
        
        # Process leads
        for i, raw_lead in enumerate(leads):
            cleaned, errors, quality = validate_lead(raw_lead)
            self.stats['leads_processed'] += 1
            
            if db_connected:
                if self.insert_staging_lead(cleaned, quality, errors):
                    self.stats['leads_inserted'] += 1
                else:
                    self.stats['leads_errors'] += 1
            
            if (i + 1) % 100 == 0:
                logger.info(f"Processed {i + 1}/{len(leads)} leads")
                if db_connected:
                    self.conn.commit()
        
        # Process applications
        for i, raw_app in enumerate(applications):
            cleaned, errors, quality = validate_application(raw_app)
            self.stats['applications_processed'] += 1
            
            if db_connected:
                if self.insert_staging_application(cleaned, quality, errors):
                    self.stats['applications_inserted'] += 1
                else:
                    self.stats['applications_errors'] += 1
            
            if (i + 1) % 100 == 0:
                logger.info(f"Processed {i + 1}/{len(applications)} applications")
                if db_connected:
                    self.conn.commit()
        
        # Final commit
        if db_connected:
            self.conn.commit()
            
            # Move staging to production
            logger.info("Moving validated records to production tables...")
            production_results = self.process_staging_to_production()
            logger.info(f"Inserted {production_results['leads']} leads and {production_results['applications']} applications to production")
            
            # Refresh views
            logger.info("Refreshing materialized views...")
            self.refresh_materialized_views()
        
        self.stats['end_time'] = datetime.now()
        self.disconnect()
        
        # Generate report if requested
        if generate_report:
            self._generate_report(source_file)
        
        return self.stats
    
    def _generate_report(self, source_file: str):
        """Generate a detailed ETL report."""
        duration = self.stats['end_time'] - self.stats['start_time']
        
        report = f"""
================================================================================
                          PSI ENGINE - ETL PIPELINE REPORT
================================================================================

Source File: {source_file}
Run Time: {self.stats['start_time'].strftime('%Y-%m-%d %H:%M:%S')}
Duration: {duration.total_seconds():.2f} seconds

--------------------------------------------------------------------------------
                                LEADS SUMMARY
--------------------------------------------------------------------------------
Total Processed:    {self.stats['leads_processed']:,}
Successfully Staged: {self.stats['leads_inserted']:,}
Errors:             {self.stats['leads_errors']:,}
Success Rate:       {(self.stats['leads_inserted'] / max(self.stats['leads_processed'], 1) * 100):.1f}%

--------------------------------------------------------------------------------
                            APPLICATIONS SUMMARY
--------------------------------------------------------------------------------
Total Processed:    {self.stats['applications_processed']:,}
Successfully Staged: {self.stats['applications_inserted']:,}
Errors:             {self.stats['applications_errors']:,}
Success Rate:       {(self.stats['applications_inserted'] / max(self.stats['applications_processed'], 1) * 100):.1f}%

--------------------------------------------------------------------------------
                               NEXT STEPS
--------------------------------------------------------------------------------
1. Review staging tables for validation errors
2. Check data quality scores in staging tables
3. Verify production table counts
4. Confirm materialized views are up to date

================================================================================
"""
        
        # Write report to file
        report_file = f"etl_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt"
        with open(report_file, 'w') as f:
            f.write(report)
        
        print(report)
        logger.info(f"Report saved to {report_file}")


def run_test():
    """Run ETL with sample test data."""
    # Create sample MongoDB export
    sample_data = {
        'leads': [
            {
                '_id': {'$oid': '507f1f77bcf86cd799439011'},
                'firstName': 'John',
                'lastName': 'Smith',
                'email': 'john.smith@example.com',
                'phone': '+61 400 123 456',
                'loanAmount': {'$numberDecimal': '450000'},
                'loanPurpose': 'Home Purchase',
                'source': 'website',
                'status': 'converted',
                'createdAt': {'$date': '2024-01-15T10:30:00.000Z'}
            },
            {
                '_id': {'$oid': '507f1f77bcf86cd799439012'},
                'first_name': 'Jane',
                'last_name': 'Doe',
                'email': 'jane.doe@example.com',
                'mobile': '0412345678',
                'loan_amount': 250000,
                'purpose': 'Refinance'
            }
        ],
        'applications': [
            {
                '_id': {'$oid': '507f1f77bcf86cd799439021'},
                'borrower': {
                    'firstName': 'John',
                    'lastName': 'Smith',
                    'email': 'john.smith@example.com',
                    'phone': '+61 400 123 456'
                },
                'loanAmount': 450000,
                'loanTerm': 360,
                'interestRate': 0.0625,
                'loanType': 'mortgage',
                'purpose': 'Home Purchase',
                'propertyValue': 600000,
                'status': 'approved',
                'stage': 'approval',
                'creditScore': 750
            }
        ]
    }
    
    # Write test file
    test_file = 'test_mongo_export.json'
    with open(test_file, 'w') as f:
        json.dump(sample_data, f, indent=2)
    
    logger.info("Created test file with sample data")
    
    # Run pipeline
    runner = ETLRunner()
    stats = runner.run(test_file, generate_report=True)
    
    # Cleanup
    os.remove(test_file)
    
    return stats


def main():
    parser = argparse.ArgumentParser(description='PSI Engine ETL Pipeline Runner')
    parser.add_argument('--source', '-s', help='Path to MongoDB JSON export file')
    parser.add_argument('--report', '-r', action='store_true', help='Generate detailed report')
    parser.add_argument('--test', '-t', action='store_true', help='Run with test data')
    parser.add_argument('--database', '-d', help='Database URL (overrides env)')
    
    args = parser.parse_args()
    
    if args.test:
        logger.info("Running ETL pipeline with test data...")
        run_test()
    elif args.source:
        runner = ETLRunner(database_url=args.database)
        runner.run(args.source, generate_report=args.report)
    else:
        parser.print_help()
        print("\nExample usage:")
        print("  python etl_runner.py --source mongo_export.json")
        print("  python etl_runner.py --source mongo_export.json --report")
        print("  python etl_runner.py --test")


if __name__ == '__main__':
    main()
