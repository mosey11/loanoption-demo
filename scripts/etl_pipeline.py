"""
PSI Engine - ETL Pipeline
MongoDB to PostgreSQL data transformation and validation

This script handles:
- Loading raw JSON exports from MongoDB
- Cleaning and normalizing data
- Validating foreign keys and data integrity
- Producing data quality scores
- Writing to Postgres staging tables
"""

import json
import re
from datetime import datetime
from typing import Any
import uuid

# Data cleaning utilities
def clean_string(value: Any) -> str | None:
    """Clean and normalize string values."""
    if value is None:
        return None
    if isinstance(value, str):
        cleaned = value.strip()
        return cleaned if cleaned else None
    return str(value)

def clean_email(email: Any) -> str | None:
    """Validate and clean email addresses."""
    if email is None:
        return None
    email_str = str(email).strip().lower()
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if re.match(email_pattern, email_str):
        return email_str
    return None

def clean_phone(phone: Any) -> str | None:
    """Normalize phone numbers."""
    if phone is None:
        return None
    # Remove all non-numeric characters except +
    phone_str = re.sub(r'[^\d+]', '', str(phone))
    if len(phone_str) >= 8:
        return phone_str
    return None

def clean_amount(amount: Any) -> float | None:
    """Clean and validate monetary amounts."""
    if amount is None:
        return None
    try:
        if isinstance(amount, dict) and '$numberDecimal' in amount:
            return float(amount['$numberDecimal'])
        return float(amount)
    except (ValueError, TypeError):
        return None

def clean_date(date_value: Any) -> datetime | None:
    """Parse various date formats from MongoDB."""
    if date_value is None:
        return None
    try:
        if isinstance(date_value, dict):
            if '$date' in date_value:
                date_str = date_value['$date']
                if isinstance(date_str, dict) and '$numberLong' in date_str:
                    timestamp = int(date_str['$numberLong']) / 1000
                    return datetime.fromtimestamp(timestamp)
                return datetime.fromisoformat(date_str.replace('Z', '+00:00'))
        if isinstance(date_value, str):
            for fmt in ['%Y-%m-%dT%H:%M:%S.%fZ', '%Y-%m-%d', '%d/%m/%Y']:
                try:
                    return datetime.strptime(date_value, fmt)
                except ValueError:
                    continue
        return None
    except Exception:
        return None

def calculate_quality_score(record: dict, required_fields: list[str]) -> float:
    """Calculate data quality score (0.0 to 1.0) based on field completeness."""
    if not required_fields:
        return 1.0
    
    present = sum(1 for field in required_fields if record.get(field) is not None)
    return round(present / len(required_fields), 2)

def validate_lead(raw_lead: dict) -> tuple[dict, list[str], float]:
    """
    Transform and validate a raw lead record from MongoDB.
    Returns: (cleaned_lead, validation_errors, quality_score)
    """
    errors = []
    
    cleaned = {
        'external_id': raw_lead.get('_id', {}).get('$oid') or raw_lead.get('_id'),
        'first_name': clean_string(raw_lead.get('firstName') or raw_lead.get('first_name')),
        'last_name': clean_string(raw_lead.get('lastName') or raw_lead.get('last_name')),
        'email': clean_email(raw_lead.get('email')),
        'phone': clean_phone(raw_lead.get('phone') or raw_lead.get('mobile')),
        'loan_amount': clean_amount(raw_lead.get('loanAmount') or raw_lead.get('loan_amount')),
        'loan_purpose': clean_string(raw_lead.get('loanPurpose') or raw_lead.get('purpose')),
        'source': clean_string(raw_lead.get('source') or raw_lead.get('leadSource')),
        'status': clean_string(raw_lead.get('status')) or 'new',
        'created_at': clean_date(raw_lead.get('createdAt') or raw_lead.get('created_at'))
    }
    
    # Validation checks
    if not cleaned['email']:
        errors.append('Invalid or missing email')
    if not cleaned['first_name'] and not cleaned['last_name']:
        errors.append('Missing name fields')
    if cleaned['loan_amount'] and cleaned['loan_amount'] < 0:
        errors.append('Negative loan amount')
        cleaned['loan_amount'] = None
    
    required_fields = ['first_name', 'last_name', 'email', 'loan_amount']
    quality_score = calculate_quality_score(cleaned, required_fields)
    
    return cleaned, errors, quality_score

def validate_application(raw_app: dict) -> tuple[dict, list[str], float]:
    """
    Transform and validate a raw application record from MongoDB.
    Returns: (cleaned_application, validation_errors, quality_score)
    """
    errors = []
    
    # Handle nested borrower object
    borrower = raw_app.get('borrower', {})
    if isinstance(borrower, str):
        borrower = {}
    
    cleaned = {
        'external_id': raw_app.get('_id', {}).get('$oid') or raw_app.get('_id'),
        'borrower_name': clean_string(
            raw_app.get('borrowerName') or 
            f"{borrower.get('firstName', '')} {borrower.get('lastName', '')}".strip() or
            raw_app.get('borrower_name')
        ),
        'borrower_email': clean_email(raw_app.get('borrowerEmail') or borrower.get('email')),
        'borrower_phone': clean_phone(raw_app.get('borrowerPhone') or borrower.get('phone')),
        'loan_amount': clean_amount(raw_app.get('loanAmount') or raw_app.get('loan_amount')),
        'loan_term_months': int(raw_app.get('loanTerm') or raw_app.get('term_months') or 0) or None,
        'interest_rate': clean_amount(raw_app.get('interestRate') or raw_app.get('rate')),
        'loan_type': clean_string(raw_app.get('loanType') or raw_app.get('type')),
        'loan_purpose': clean_string(raw_app.get('purpose') or raw_app.get('loanPurpose')),
        'property_value': clean_amount(raw_app.get('propertyValue') or raw_app.get('property_value')),
        'property_address': clean_string(raw_app.get('propertyAddress') or raw_app.get('address')),
        'status': clean_string(raw_app.get('status')) or 'submitted',
        'stage': clean_string(raw_app.get('stage')) or 'intake',
        'credit_score': int(raw_app.get('creditScore') or raw_app.get('credit_score') or 0) or None,
        'submitted_at': clean_date(raw_app.get('submittedAt') or raw_app.get('submitted_at') or raw_app.get('createdAt')),
        'approved_at': clean_date(raw_app.get('approvedAt') or raw_app.get('approved_at')),
        'settled_at': clean_date(raw_app.get('settledAt') or raw_app.get('settled_at'))
    }
    
    # Calculate LVR if possible
    if cleaned['loan_amount'] and cleaned['property_value'] and cleaned['property_value'] > 0:
        cleaned['lvr'] = round(cleaned['loan_amount'] / cleaned['property_value'], 4)
    else:
        cleaned['lvr'] = None
    
    # Validation checks
    if not cleaned['borrower_name']:
        errors.append('Missing borrower name')
    if not cleaned['loan_amount']:
        errors.append('Missing loan amount')
    if cleaned['loan_amount'] and cleaned['loan_amount'] < 1000:
        errors.append('Loan amount too low')
    if cleaned['credit_score'] and (cleaned['credit_score'] < 300 or cleaned['credit_score'] > 900):
        errors.append('Invalid credit score range')
        cleaned['credit_score'] = None
    if cleaned['lvr'] and cleaned['lvr'] > 1.0:
        errors.append('LVR exceeds 100%')
    
    required_fields = ['borrower_name', 'borrower_email', 'loan_amount', 'loan_type', 'status']
    quality_score = calculate_quality_score(cleaned, required_fields)
    
    return cleaned, errors, quality_score

def process_mongo_export(leads_json: list[dict], applications_json: list[dict]) -> dict:
    """
    Process complete MongoDB export and return cleaned data with statistics.
    """
    results = {
        'leads': {
            'processed': [],
            'total': len(leads_json),
            'valid': 0,
            'errors': 0,
            'avg_quality': 0.0
        },
        'applications': {
            'processed': [],
            'total': len(applications_json),
            'valid': 0,
            'errors': 0,
            'avg_quality': 0.0
        }
    }
    
    # Process leads
    lead_quality_scores = []
    for raw_lead in leads_json:
        cleaned, errors, quality = validate_lead(raw_lead)
        lead_quality_scores.append(quality)
        
        results['leads']['processed'].append({
            'cleaned': cleaned,
            'errors': errors,
            'quality_score': quality,
            'raw_data': raw_lead
        })
        
        if not errors:
            results['leads']['valid'] += 1
        else:
            results['leads']['errors'] += 1
    
    if lead_quality_scores:
        results['leads']['avg_quality'] = round(sum(lead_quality_scores) / len(lead_quality_scores), 2)
    
    # Process applications
    app_quality_scores = []
    for raw_app in applications_json:
        cleaned, errors, quality = validate_application(raw_app)
        app_quality_scores.append(quality)
        
        results['applications']['processed'].append({
            'cleaned': cleaned,
            'errors': errors,
            'quality_score': quality,
            'raw_data': raw_app
        })
        
        if not errors:
            results['applications']['valid'] += 1
        else:
            results['applications']['errors'] += 1
    
    if app_quality_scores:
        results['applications']['avg_quality'] = round(sum(app_quality_scores) / len(app_quality_scores), 2)
    
    return results

# Example usage and testing
if __name__ == '__main__':
    # Sample MongoDB-style documents for testing
    sample_leads = [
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
            'email': 'invalid-email',
            'mobile': '0412345678',
            'loan_amount': 250000,
            'purpose': 'Refinance'
        }
    ]
    
    sample_applications = [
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
            'propertyAddress': '123 Main St, Sydney NSW 2000',
            'status': 'approved',
            'stage': 'approval',
            'creditScore': 750,
            'submittedAt': {'$date': '2024-01-16T09:00:00.000Z'},
            'approvedAt': {'$date': '2024-01-20T14:30:00.000Z'}
        }
    ]
    
    # Process the sample data
    results = process_mongo_export(sample_leads, sample_applications)
    
    print('=== ETL Pipeline Results ===\n')
    print(f"Leads Processed: {results['leads']['total']}")
    print(f"  Valid: {results['leads']['valid']}")
    print(f"  With Errors: {results['leads']['errors']}")
    print(f"  Avg Quality Score: {results['leads']['avg_quality']}\n")
    
    print(f"Applications Processed: {results['applications']['total']}")
    print(f"  Valid: {results['applications']['valid']}")
    print(f"  With Errors: {results['applications']['errors']}")
    print(f"  Avg Quality Score: {results['applications']['avg_quality']}\n")
    
    # Show sample cleaned data
    print('=== Sample Cleaned Lead ===')
    print(json.dumps(results['leads']['processed'][0]['cleaned'], indent=2, default=str))
    
    print('\n=== Sample Cleaned Application ===')
    print(json.dumps(results['applications']['processed'][0]['cleaned'], indent=2, default=str))
