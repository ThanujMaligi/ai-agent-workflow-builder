-- ==============================================================================
-- AI AGENT WORKFLOW BUILDER - HASURA / POSTGRESQL DATABASE SCHEMA
-- Target Database: PostgreSQL 14+ / Hasura GraphQL Engine
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. ORGANIZATIONS & MEMBERSHIP (Layer 1 Tenant Isolation)
-- ------------------------------------------------------------------------------

CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    quota_limit INT NOT NULL DEFAULT 50,
    quota_used INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TYPE org_role AS ENUM ('owner', 'editor', 'viewer');

CREATE TABLE org_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    role org_role NOT NULL DEFAULT 'editor',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, org_id)
);

-- ------------------------------------------------------------------------------
-- 2. WORKFLOWS & DEFINITIONS
-- ------------------------------------------------------------------------------

CREATE TABLE workflows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_by UUID NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TYPE step_type AS ENUM (
    'llm_call',
    'http_request',
    'db_write',
    'notify',
    'conditional_branch',
    'approval_gate'
);

CREATE TABLE workflow_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    step_order INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    type step_type NOT NULL,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(workflow_id, step_order)
);

CREATE TYPE trigger_type AS ENUM (
    'manual',
    'webhook',
    'scheduled',
    'database_event'
);

CREATE TABLE workflow_triggers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    type trigger_type NOT NULL,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 3. WORKFLOW RUNS & STEP EXECUTIONS (Live Subscriptions & State)
-- ------------------------------------------------------------------------------

CREATE TYPE run_status AS ENUM (
    'pending',
    'running',
    'paused',
    'completed',
    'failed'
);

CREATE TABLE workflow_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    triggered_by VARCHAR(255) NOT NULL,
    status run_status NOT NULL DEFAULT 'pending',
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    finished_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE step_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_run_id UUID NOT NULL REFERENCES workflow_runs(id) ON DELETE CASCADE,
    step_id UUID NOT NULL REFERENCES workflow_steps(id) ON DELETE CASCADE,
    status run_status NOT NULL DEFAULT 'pending',
    input JSONB DEFAULT '{}'::jsonb,
    output JSONB DEFAULT '{}'::jsonb,
    error TEXT,
    attempt_count INT NOT NULL DEFAULT 0,
    approved_by UUID,
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------------
-- 4. AGGREGATED COMPUTED VIEW (Org Monthly Quota & Run Duration Metrics)
-- ------------------------------------------------------------------------------

CREATE OR REPLACE VIEW org_monthly_usage AS
SELECT 
    o.id AS org_id,
    o.name AS org_name,
    o.quota_limit,
    o.quota_used,
    COUNT(wr.id) AS total_runs_this_month,
    COALESCE(AVG(EXTRACT(EPOCH FROM (wr.finished_at - wr.started_at))), 0) AS avg_run_duration_seconds
FROM organizations o
LEFT JOIN workflows w ON w.org_id = o.id
LEFT JOIN workflow_runs wr ON wr.workflow_id = w.id 
    AND wr.started_at >= date_trunc('month', CURRENT_TIMESTAMP)
GROUP BY o.id, o.name, o.quota_limit, o.quota_used;

-- ------------------------------------------------------------------------------
-- 5. INDEXES FOR PERFORMANCE & CROSS-TENANT ISOLATION
-- ------------------------------------------------------------------------------

CREATE INDEX idx_org_members_user_org ON org_members(user_id, org_id);
CREATE INDEX idx_workflows_org_id ON workflows(org_id);
CREATE INDEX idx_workflow_steps_wf_id ON workflow_steps(workflow_id, step_order);
CREATE INDEX idx_workflow_runs_wf_id ON workflow_runs(workflow_id);
CREATE INDEX idx_step_runs_wf_run_id ON step_runs(workflow_run_id);
