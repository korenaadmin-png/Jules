# AI Employee Orchestration Platform - Design Document

## Vision
A platform to orchestrate AI "employees" with defined roles, persistent memory, and graduated autonomy, leveraging existing subscriptions (Claude Pro, ChatGPT Plus, etc.) via ACP and connecting to business systems via MCP.

## System Architecture

### 1. Layers
- **Business Systems Layer (MCP)**: Integrations with Google Ads, Shopify, Slack, etc., using the Model Context Protocol.
- **Employee Layer**: The core logic defining personas, skills, memory, and autonomy (Hermes 7-level model).
- **Runtime Layer (ACP + API + Local)**: A tiered router that prefers subscription-backed CLI runtimes (via ACP) before falling back to APIs or local models.

### 2. High-Level Components
- **Dashboard (Next.js)**: UI for managing employees, monitoring logs, and approving gated actions.
- **Orchestrator**: Coordinates tasks, manages multi-agent communication, and handles delegation.
- **Context Assembler**: Gathers persona instructions, relevant memory (RAG), and tool definitions for the agent.
- **Gatekeeper**: A security-first executor that validates tool calls against employee permissions and autonomy levels.
- **Memory Vault**: Persistent multi-level memory (Working, Short-term, Long-term) using PostgreSQL and Vector storage (pgvector).

## Tech Stack
- **Framework**: Next.js 14+ (App Router, TypeScript)
- **Database**: PostgreSQL (with pgvector for RAG)
- **ORM**: Prisma
- **Task Queue**: BullMQ with Redis (for L4/L5 autonomy and long-running tasks)
- **Agent Protocols**:
  - **ACP (Agent Client Protocol)**: To wrap subscription-backed CLIs (Claude Code, Goose, etc.)
  - **MCP (Model Context Protocol)**: To connect to external tools and services.
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS + Shadcn UI

## Data Models

### Employee
- `id`, `name`, `role`, `persona` (system prompt)
- `autonomyLevel` (1-7)
- `runtimeConfig` (Preferred tier, specific model IDs)
- `permissions` (JSON object defining tool-specific scopes)
- `budgetLimit` (Monthly cap)

### Integration / Tool
- `type` (MCP, Custom)
- `config` (Endpoint, credentials)
- `status` (Active, Disabled)

### Audit Log
- `timestamp`, `employeeId`, `action`, `tool`, `input`, `output`, `cost`, `status` (Success, Failure, Pending Approval)

## Security Architecture

### Credential Management
- All secrets (API keys, OAuth tokens) are encrypted at rest using AES-256-GCM.
- Secrets are only decrypted in memory during tool execution and never logged.
- **Secret Isolation**: Credentials are scoped to specific integrations and only accessible to employees with explicit permission to use those integrations.

### Tool Call Validation (Gatekeeper)
- The **Executor** is decoupled from the **LLM**.
- Before any tool call is executed:
  1. The tool name and arguments are parsed.
  2. The Employee's `permissions` and `autonomyLevel` are checked.
  3. If the action is "Hard-Gated" (e.g., ad spend > $X), it is paused, and a request is sent to the user.
  4. Only after validation/approval is the tool actually called.
- **Defense against RCE/Bypass**: Tool arguments are strictly validated against a schema. No shell execution of untrusted strings. We explicitly block line continuation, busybox/GNU long-option abbreviations in any shell-like tool calls.

### Prompt Injection Defense
- Use of structured tool calls (JSON/XML) instead of free-form text for tool interaction.
- Strict output parsing and validation.
- **Sandboxing**: Any tool that requires code execution runs in a disposable Docker container or gVisor sandbox.
- **Untrusted Content Handling**: Content from external sources (web, email, MCP) is treated as untrusted and clearly delimited in the context assembly, preventing it from being interpreted as instructions.

### Audit Log Integrity
- **Append-only log**: Implemented using a write-ahead log pattern where entries are signed to detect tampering.

## Autonomy Framework (Hermes 7-Level)
1. **L1 (Suggest)**: Drafts content/actions, requires manual copy-paste or full review.
2. **L2 (Approve)**: One-click "Apply" in the dashboard.
3. **L3 (Notify)**: Executes and sends a notification of what was done.
4. **L4 (Scheduled)**: Runs on cron jobs independently.
5. **L5 (Omni-channel)**: Can initiate communication via Slack/Email.
6. **L6 (Coordinated)**: Can delegate tasks to other employees.
7. **L7 (Self-Improving)**: Can update its own skills and prompts based on feedback/results.

## Build Phases

### Phase 1: Foundation
- Repository setup, DB schema, and basic Employee CRUD.
- Tiered Runtime Router implementation (API fallback logic).

### Phase 2: The Agentic Core
- Context Assembler and basic ReAct loop.
- MCP integration for basic tools (File system, Google Search).
- Hermes L1-L2 autonomy.

### Phase 3: Memory & Advanced Autonomy
- Multi-level memory with pgvector.
- Implementation of L3-L4 autonomy (Scheduler).
- Audit log and cost tracking.

### Phase 4: Scaling & Security
- Hard-gate enforcement.
- Inter-employee communication (L6).
- Advanced UI/Dashboard for monitoring.
- Security hardening (Secret isolation, Injection defenses).
