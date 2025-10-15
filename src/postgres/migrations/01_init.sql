-- =====================================
-- IMMUNE MESH - PostgreSQL Database Schema
-- Version 1.0.0 - Phase 0 Implementation
-- =====================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================
-- CORE TABLES
-- =====================================

-- Threat Capsules - Main storage table
CREATE TABLE IF NOT EXISTS capsules (
    id UUID PRIMARY KEY,
    spec_version VARCHAR(10) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    producer_org_id VARCHAR(50) NOT NULL,
    producer_node_id VARCHAR(100) NOT NULL,
    producer_software_name VARCHAR(100) NOT NULL,
    producer_software_version VARCHAR(50) NOT NULL,
    context_type VARCHAR(50) NOT NULL,
    context_severity VARCHAR(20) NOT NULL CHECK (context_severity IN ('informational', 'low', 'medium', 'high', 'critical')),
    context_confidence FLOAT NOT NULL CHECK (context_confidence >= 0 AND context_confidence <= 1),
    signals TEXT NOT NULL,  -- JSON stored as text for flexibility
    explain_data TEXT,      -- JSON stored as text
    privacy_data TEXT,      -- JSON stored as text
    replay_data TEXT,       -- JSON stored as text
    mitigations TEXT,       -- JSON stored as text
    policy_refs TEXT,       -- JSON stored as text
    attestations TEXT,      -- JSON stored as text
    canonical_sha256_hash VARCHAR(64) NOT NULL UNIQUE,

    -- Encrypted envelope storage (from DSSE or direct capsules)
    envelope TEXT,          -- For DSSE envelopes
    envelope_type VARCHAR(20) DEFAULT 'direct' CHECK (envelope_type IN ('direct', 'dsse')),

    -- Processing metadata
    status VARCHAR(20) NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'validated', 'rejected', 'distilled')),
    alert_sent BOOLEAN DEFAULT FALSE,
    processed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_capsules_created_at ON capsules (created_at);
CREATE INDEX IF NOT EXISTS idx_capsules_status ON capsules (status);
CREATE INDEX IF NOT EXISTS idx_capsules_severity ON capsules (context_severity);
CREATE INDEX IF NOT EXISTS idx_capsules_type ON capsules (context_type);
CREATE INDEX IF NOT EXISTS idx_capsules_alert_sent ON capsules (alert_sent);
CREATE INDEX IF NOT EXISTS idx_capsules_org_node ON capsules (producer_org_id, producer_node_id);

-- =====================================
-- ENTERPRISE FEATURES
-- =====================================

-- Webhook configurations for alerting
CREATE TABLE IF NOT EXISTS webhooks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    url TEXT NOT NULL UNIQUE,
    description TEXT,
    alert_threshold VARCHAR(20) DEFAULT 'high' CHECK (alert_threshold IN ('informational', 'low', 'medium', 'high', 'critical')),
    enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Webhook delivery logs
CREATE TABLE IF NOT EXISTS webhook_deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    webhook_id UUID NOT NULL REFERENCES webhooks(id) ON DELETE CASCADE,
    capsule_id UUID NOT NULL REFERENCES capsules(id) ON DELETE CASCADE,
    response_status INT,
    response_body TEXT,
    success BOOLEAN NOT NULL,
    delivered_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================
-- SECURITY & ENCRYPTION
-- =====================================

-- Encrypted capsule data storage (using pgcrypto)
-- Note: Actual encryption/decryption happens in application layer
CREATE TABLE IF NOT EXISTS encrypted_capsules (
    id UUID PRIMARY KEY REFERENCES capsules(id) ON DELETE CASCADE,
    encrypted_envelope BYTEA,  -- pgp_sym_encrypt stored here
    encryption_key_hash VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================
-- AUDIT & COMPLIANCE
-- =====================================

-- Operation audit log
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(50) NOT NULL,
    record_id UUID,
    operation VARCHAR(10) NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
    old_values JSONB,
    new_values JSONB,
    changed_by TEXT,  -- Could reference user/org later
    changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================
-- INITIAL DATA
-- =====================================

-- Insert default webhook configuration
INSERT INTO webhooks (url, description, alert_threshold) VALUES
('http://localhost:3000/webhook', 'Development webhook endpoint', 'high')
ON CONFLICT (url) DO NOTHING;

-- =====================================
-- FUNCTIONS & TRIGGERS
-- =====================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update trigger to relevant tables
CREATE TRIGGER update_webhooks_updated_at BEFORE UPDATE ON webhooks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Audit trigger function
CREATE OR REPLACE FUNCTION audit_capsule_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        INSERT INTO audit_log (table_name, record_id, operation, old_values)
        VALUES ('capsules', OLD.id, TG_OP, row_to_json(OLD));
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_log (table_name, record_id, operation, old_values, new_values)
        VALUES ('capsules', NEW.id, TG_OP, row_to_json(OLD), row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO audit_log (table_name, record_id, operation, new_values)
        VALUES ('capsules', NEW.id, TG_OP, row_to_json(NEW));
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

-- Apply audit trigger (for compliance/monitoring)
-- CREATE TRIGGER audit_capsule_trigger AFTER INSERT OR UPDATE OR DELETE ON capsules
--     FOR EACH ROW EXECUTE FUNCTION audit_capsule_changes();

-- LLM Audit Logs table for AI Firewall Recorder
CREATE TABLE IF NOT EXISTS llm_audit_logs (
    id BIGSERIAL PRIMARY KEY,
    session_id VARCHAR(100) NOT NULL,
    provider VARCHAR(50) NOT NULL,  -- openai, anthropic, azure, etc.
    model VARCHAR(100) NOT NULL,
    user_id VARCHAR(100),
    user_role VARCHAR(50),
    department VARCHAR(100),
    region VARCHAR(50),
    billing_code VARCHAR(100),
    prompt_data JSONB,           -- Redacted prompt data
    response_data JSONB,         -- Redacted response data
    duration_ms INTEGER,
    status_code INTEGER,
    compliance_flags JSONB,      -- Applied compliance rules
    created_at TIMESTAMPTZ DEFAULT NOW(),
    redacted_at TIMESTAMPTZ DEFAULT NOW(),
    compliance_hashes TEXT[]     -- Cryptographic compliance hashes
);

-- Indexes for performance on audit logs
CREATE INDEX IF NOT EXISTS idx_audit_session ON llm_audit_logs (session_id);
CREATE INDEX IF NOT EXISTS idx_audit_provider ON llm_audit_logs (provider);
CREATE INDEX IF NOT EXISTS idx_audit_user ON llm_audit_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_audit_department ON llm_audit_logs (department);
CREATE INDEX IF NOT EXISTS idx_audit_timestamps ON llm_audit_logs (created_at, redacted_at);

-- =====================================
-- INITIALIZATION COMPLETE
-- =====================================
SELECT 'AI Firewall Recorder PostgreSQL schema initialized successfully' AS status;
