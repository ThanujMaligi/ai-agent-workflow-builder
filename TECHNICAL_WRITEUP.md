# Technical Take-Home Write-Up: AI Agent Workflow Builder

**Candidate Submission Details:**
* **Live Deployed Application (Vercel):** [https://ai-agent-workflow-builder-three.vercel.app/](https://ai-agent-workflow-builder-three.vercel.app/)
* **GitHub Repository:** [https://github.com/ThanujMaligi/ai-agent-workflow-builder](https://github.com/ThanujMaligi/ai-agent-workflow-builder)
* **Architecture:** Next.js 14 App Router, Hasura GraphQL Engine, PostgreSQL, TailwindCSS (Dify.ai Glassmorphism Theme), Google Gemini 2.5 Flash API.

---

## 1. Executive Summary & Design Overview

This application implements a multi-tenant visual AI Agent Workflow Orchestrator inspired by **Dify.ai**. It solves the core problem of securely chaining LLMs, APIs, conditional logic, and human approval gates across isolated enterprise organizations.

### Key Highlights:
1. **Hasura 2-Layer RBAC Security:** 
   - **Layer 1 (Tenant Isolation):** Enforces strict RLS (`X-Hasura-Org-Id`). Direct UUID guessing across organizations returns `403 Access Denied`.
   - **Layer 2 (Step & Action Gating):** Privilege checking for sensitive step creation (`db_write`, `notify`) and mid-execution approval gate overrides.
2. **Real Google Gemini 2.5 Flash API:** Chained directly into workflow execution with retries and structured sentiment/urgency output.
3. **Human-in-the-Loop Governance:** Live paused execution stream awaiting role-based approval (`approveStep`).
4. **Indian Persona Suite:** Configured with Rohan Sharma (Owner), Ananya Patel (Editor), Vikram Malhotra (Viewer), and Rahul Verma (Org B Owner).

---

## 2. Hasura GraphQL & PostgreSQL Schema DDL

The database DDL is maintained in [`hasura/schema.sql`](file:///C:/Users/malig/Desktop/ai-agent-workflow-builder/hasura/schema.sql):

```sql
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    quota_limit INT DEFAULT 50,
    quota_used INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE org_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL,
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    role VARCHAR(50) CHECK (role IN ('owner', 'editor', 'viewer')),
    user_name VARCHAR(255) NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    UNIQUE(user_id, org_id)
);

CREATE TABLE workflows (
    id VARCHAR(255) PRIMARY KEY,
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_by VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE workflow_steps (
    id VARCHAR(255) PRIMARY KEY,
    workflow_id VARCHAR(255) REFERENCES workflows(id) ON DELETE CASCADE,
    step_order INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    config JSONB DEFAULT '{}'::jsonb
);

CREATE TABLE workflow_runs (
    id VARCHAR(255) PRIMARY KEY,
    workflow_id VARCHAR(255) REFERENCES workflows(id) ON DELETE CASCADE,
    workflow_name VARCHAR(255) NOT NULL,
    triggered_by VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    finished_at TIMESTAMPTZ
);

CREATE TABLE step_runs (
    id VARCHAR(255) PRIMARY KEY,
    workflow_run_id VARCHAR(255) REFERENCES workflow_runs(id) ON DELETE CASCADE,
    step_id VARCHAR(255) REFERENCES workflow_steps(id) ON DELETE CASCADE,
    step_name VARCHAR(255) NOT NULL,
    step_type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    output JSONB,
    approved_by VARCHAR(255),
    attempt_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 3. Evaluation Criteria Answers

### A. How is Layer 1 Tenant Isolation Enforced?
Hasura metadata tracks all tables with RLS permission rules matching `{"org_id": {"_eq": "X-Hasura-Org-Id"}}`. If a user from Org B (Rahul Verma) attempts to fetch Org A's workflow UUID directly via GraphQL API or frontend URL, Hasura filters out the rows and returns `null` / `403 Access Denied`.

### B. How is Layer 2 Step Gating & Approvals Enforced?
Step creation checks the user's role in `org_members`. Adding `db_write` or `notify` steps throws a backend validation exception unless `role === 'owner'`. During execution, when a step of type `approval_gate` is reached, status switches to `paused`. Resuming requires invoking the Hasura Action `approveStep`, which checks that `X-Hasura-User-Id` has `owner` or `editor` role in that organization.

### C. How is Gemini 2.5 Flash LLM Call Handled?
The step executor sends prompt data to Google Gemini API (`gemini-2.5-flash`). Response JSON is parsed into `{ sentiment, urgency }` and passed down the execution chain to drive `conditional_branch` routing decisions.

---

## 4. Verification & Live URL
* **Vercel Live URL:** [https://ai-agent-workflow-builder-three.vercel.app/](https://ai-agent-workflow-builder-three.vercel.app/)
* **Automated Verification:** Accessible directly via the **Run Scenario Suite** button on the live app.
