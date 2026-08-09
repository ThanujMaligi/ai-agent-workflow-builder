# 🤖 Dify-Style Multi-Tenant AI Agent Workflow Builder

[![Live Demo](https://img.shields.io/badge/Vercel_Live_Demo-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://ai-agent-workflow-builder-three.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Hasura](https://img.shields.io/badge/Hasura_GraphQL-3344DD?style=for-the-badge&logo=hasura&logoColor=white)](https://hasura.io/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini_2.5-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://aistudio.google.com/)

A production-grade, multi-tenant AI Agent Workflow Builder inspired by **Dify.ai**, featuring **Hasura 2-Layer RBAC Security**, **Google Gemini 2.5 Flash LLM**, **Human-in-the-Loop Approval Gates**, and **Indian Personas**.

🌐 **Live Deployed URL:** [https://ai-agent-workflow-builder-three.vercel.app/](https://ai-agent-workflow-builder-three.vercel.app/)

---

## 🌟 Key Architecture & Capabilities

### 1. 🛡️ Hasura 2-Layer RBAC Engine
* **Layer 1 (Tenant Isolation):** Enforces Row-Level Security (`X-Hasura-Org-Id`) across `Apex AI Tech India (Org A)` and `Nexus Innovations Bengaluru (Org B)`. Cross-tenant direct UUID guessing returns `403 Access Denied`.
* **Layer 2 (Step & Action Gating):** 
  * Creating `db_write` or `notify` steps requires an `owner` role.
  * Resuming `approval_gate` steps backend-verifies that the approver holds `owner` or `editor` privileges.

### 2. ⚡ Real Google Gemini 2.5 Flash LLM Integration
* Executes real-time prompt analysis (`gemini-2.5-flash`) to evaluate lead urgency and sentiment.
* Feeds structured JSON data (`{ sentiment: "positive", urgency: "high" }`) directly into down-stream `conditional_branch` nodes.

### 3. ⏸️ Human-in-the-Loop Approval Gates
* Execution pauses at Step #4 (`approval_gate`), updating status to `paused`.
* Emits live GraphQL subscription events to the Dify execution stream panel.
* Halts pipeline until an authorized Owner (Rohan Sharma) invokes `approveStep`.

### 4. 🇮🇳 Pre-Configured Indian Personas
* **Rohan Sharma** — Org A Owner (`rohan.sharma@apexai.in`)
* **Ananya Patel** — Org A Editor (`ananya.patel@apexai.in`)
* **Vikram Malhotra** — Org A Viewer (`vikram.m@apexai.in`)
* **Rahul Verma** — Org B Owner (`rahul.verma@nexusinnovations.in`)

---

## 📸 Screenshots & Dify UI Design

### Dify-Style Full-Bleed Hero & Translucent Glassmorphism
![Main Dashboard](./public/building.png)

---

## 🛠️ Project Setup & Local Execution

### Prerequisites
* Node.js v18+
* pnpm / npm / yarn

### Installation
```bash
git clone https://github.com/ThanujMaligi/ai-agent-workflow-builder.git
cd ai-agent-workflow-builder
pnpm install
```

### Environment Configuration (`.env.local`)
```env
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_HASURA_GRAPHQL_URL=http://localhost:8080/v1/graphql
```

### Running Locally
```bash
pnpm run dev
# Open http://localhost:3000
```

---

## 🧪 Automated Scenario Verification Suite
Click **Run Scenario Suite** in the top header to run one-click automated tests verifying all 6 hiring evaluation criteria live on screen.
