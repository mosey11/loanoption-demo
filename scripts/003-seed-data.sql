-- PSI Engine - Seed Data
-- Sample data for development and testing

-- Seed Lenders
INSERT INTO lenders (name, code, product_types, avg_approval_days, is_active) VALUES
('Commonwealth Bank', 'CBA', ARRAY['personal', 'mortgage', 'business'], 3.5, true),
('Westpac', 'WBC', ARRAY['personal', 'mortgage', 'auto'], 4.2, true),
('ANZ', 'ANZ', ARRAY['personal', 'mortgage', 'business', 'auto'], 3.8, true),
('NAB', 'NAB', ARRAY['personal', 'mortgage', 'business'], 4.0, true),
('Macquarie', 'MQG', ARRAY['mortgage', 'business'], 5.5, true),
('Pepper Money', 'PEP', ARRAY['personal', 'mortgage'], 2.5, true),
('Liberty Financial', 'LIB', ARRAY['personal', 'mortgage', 'auto'], 3.0, true),
('Latitude', 'LAT', ARRAY['personal', 'auto'], 1.5, true),
('Resimac', 'RES', ARRAY['mortgage'], 4.5, true),
('Bluestone', 'BLU', ARRAY['mortgage', 'business'], 5.0, true)
ON CONFLICT (code) DO NOTHING;

-- Seed Brokers
INSERT INTO brokers (name, email, phone, license_number, commission_rate, is_active) VALUES
('Sarah Mitchell', 'sarah.mitchell@loanoptions.ai', '+61 400 111 222', 'BRK001234', 0.0120, true),
('James Wilson', 'james.wilson@loanoptions.ai', '+61 400 222 333', 'BRK001235', 0.0115, true),
('Emma Thompson', 'emma.thompson@loanoptions.ai', '+61 400 333 444', 'BRK001236', 0.0125, true),
('Michael Chen', 'michael.chen@loanoptions.ai', '+61 400 444 555', 'BRK001237', 0.0110, true),
('Lisa Anderson', 'lisa.anderson@loanoptions.ai', '+61 400 555 666', 'BRK001238', 0.0130, true),
('David Kumar', 'david.kumar@loanoptions.ai', '+61 400 666 777', 'BRK001239', 0.0118, true),
('Rachel O''Brien', 'rachel.obrien@loanoptions.ai', '+61 400 777 888', 'BRK001240', 0.0122, true),
('Tom Nguyen', 'tom.nguyen@loanoptions.ai', '+61 400 888 999', 'BRK001241', 0.0115, true)
ON CONFLICT (email) DO NOTHING;

-- Generate sample leads and applications using a function
DO $$
DECLARE
    broker_ids UUID[];
    lender_ids UUID[];
    lead_id UUID;
    app_id UUID;
    i INTEGER;
    random_broker UUID;
    random_lender UUID;
    random_amount DECIMAL;
    random_status VARCHAR(50);
    random_stage VARCHAR(50);
    random_date TIMESTAMP;
    statuses VARCHAR(50)[] := ARRAY['submitted', 'in_review', 'approved', 'declined', 'settled', 'withdrawn'];
    stages VARCHAR(50)[] := ARRAY['intake', 'documentation', 'assessment', 'approval', 'settlement'];
    purposes VARCHAR(100)[] := ARRAY['Home Purchase', 'Refinance', 'Investment Property', 'Debt Consolidation', 'Business Expansion', 'Vehicle Purchase'];
BEGIN
    -- Get broker and lender IDs
    SELECT ARRAY_AGG(id) INTO broker_ids FROM brokers;
    SELECT ARRAY_AGG(id) INTO lender_ids FROM lenders;
    
    -- Generate 500 leads and applications
    FOR i IN 1..500 LOOP
        random_broker := broker_ids[1 + floor(random() * array_length(broker_ids, 1))::int];
        random_lender := lender_ids[1 + floor(random() * array_length(lender_ids, 1))::int];
        random_amount := 50000 + floor(random() * 950000);
        random_date := NOW() - (random() * INTERVAL '180 days');
        
        -- Weighted status distribution
        IF random() < 0.15 THEN
            random_status := 'submitted';
            random_stage := 'intake';
        ELSIF random() < 0.30 THEN
            random_status := 'in_review';
            random_stage := stages[2 + floor(random() * 2)::int];
        ELSIF random() < 0.55 THEN
            random_status := 'approved';
            random_stage := 'approval';
        ELSIF random() < 0.70 THEN
            random_status := 'settled';
            random_stage := 'settlement';
        ELSIF random() < 0.90 THEN
            random_status := 'declined';
            random_stage := stages[2 + floor(random() * 3)::int];
        ELSE
            random_status := 'withdrawn';
            random_stage := stages[1 + floor(random() * 4)::int];
        END IF;
        
        -- Insert lead
        INSERT INTO leads (
            first_name, last_name, email, phone, loan_amount, loan_purpose,
            source, broker_id, status, quality_score, created_at
        ) VALUES (
            'Lead' || i,
            'Customer' || i,
            'customer' || i || '@example.com',
            '+61 4' || lpad((floor(random() * 100000000))::text, 8, '0'),
            random_amount,
            purposes[1 + floor(random() * array_length(purposes, 1))::int],
            CASE floor(random() * 4)::int WHEN 0 THEN 'website' WHEN 1 THEN 'referral' WHEN 2 THEN 'partner' ELSE 'direct' END,
            random_broker,
            CASE WHEN random() < 0.7 THEN 'converted' ELSE 'new' END,
            0.5 + random() * 0.5,
            random_date - INTERVAL '7 days'
        ) RETURNING id INTO lead_id;
        
        -- Insert application
        INSERT INTO applications (
            lead_id, broker_id, lender_id, borrower_name, borrower_email, borrower_phone,
            loan_amount, loan_term_months, interest_rate, loan_type, loan_purpose,
            property_value, lvr, status, stage, credit_score, risk_score, settlement_probability,
            submitted_at, approved_at, settled_at, created_at
        ) VALUES (
            lead_id,
            random_broker,
            random_lender,
            'Lead' || i || ' Customer' || i,
            'customer' || i || '@example.com',
            '+61 4' || lpad((floor(random() * 100000000))::text, 8, '0'),
            random_amount,
            CASE floor(random() * 4)::int WHEN 0 THEN 12 WHEN 1 THEN 24 WHEN 2 THEN 36 ELSE 60 END,
            0.05 + random() * 0.10,
            CASE floor(random() * 4)::int WHEN 0 THEN 'personal' WHEN 1 THEN 'mortgage' WHEN 2 THEN 'business' ELSE 'auto' END,
            purposes[1 + floor(random() * array_length(purposes, 1))::int],
            random_amount * (1.2 + random() * 0.8),
            0.5 + random() * 0.4,
            random_status,
            random_stage,
            550 + floor(random() * 300),
            random() * 0.5,
            0.4 + random() * 0.5,
            random_date,
            CASE WHEN random_status IN ('approved', 'settled') THEN random_date + (random() * INTERVAL '14 days') ELSE NULL END,
            CASE WHEN random_status = 'settled' THEN random_date + (random() * INTERVAL '30 days') ELSE NULL END,
            random_date
        ) RETURNING id INTO app_id;
        
        -- Insert settlement if settled
        IF random_status = 'settled' THEN
            INSERT INTO settlements (
                application_id, lender_id, broker_id, final_amount, commission_amount,
                settlement_date, upfront_commission, trail_commission, total_revenue
            ) VALUES (
                app_id,
                random_lender,
                random_broker,
                random_amount,
                random_amount * 0.012,
                (random_date + (random() * INTERVAL '30 days'))::date,
                random_amount * 0.008,
                random_amount * 0.004,
                random_amount * 0.012
            );
        END IF;
        
        -- Insert some events
        INSERT INTO application_events (application_id, event_type, to_status, to_stage, created_at)
        VALUES (app_id, 'application_created', 'submitted', 'intake', random_date);
        
        IF random_status != 'submitted' THEN
            INSERT INTO application_events (application_id, event_type, from_status, to_status, from_stage, to_stage, created_at)
            VALUES (app_id, 'status_change', 'submitted', random_status, 'intake', random_stage, random_date + INTERVAL '1 day');
        END IF;
    END LOOP;
END $$;

-- Refresh materialized views after seeding
SELECT refresh_analytics_views();
