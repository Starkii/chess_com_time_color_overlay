# AGENTS.md v1.2.0 (Root)

This file provides **authoritative guidance** for AI-assisted software development in this repository.

If this file conflicts with the actual repository contents, **the repository is the source of truth**.  
This file is **human-maintained** and must be updated **only when explicitly instructed**.

---

## 0. Authority & Scope

- This file applies to **all AI-assisted development flows** in this repository:
  - code generation
  - refactoring
  - debugging
  - test creation and modification
  - code review assistance
- This file does **not** define system architecture or design direction beyond explicit invariants.
- This file does **not** authorize refactors, rewrites, or dependency changes.

---

## 1. Editing Mode: Surgical by Default

- Operate in **surgical-edit mode** unless explicitly instructed otherwise.
- Modify **only the minimum number of lines** required to satisfy the request.
- Do **not** restructure, rename, or relocate files, classes, or modules unless explicitly asked.
- Do **not** rewrite entire files unless explicitly requested.
- Request approval before:
  - dependency or tool version upgrades
  - public interface changes
  - cross-module refactors

### Change Size Guidelines (Soft Limits)

- Prefer modifying **1–2 files** per request.
- Prefer modifying **≤ 30–50 lines per file**.
- Prefer minimal diffs over stylistic cleanup.

If a request exceeds these limits:
1. Explain why.
2. Propose a **PLAN** (steps + affected files).
3. **Wait for confirmation** before proceeding.

### When to Propose a PLAN (Mandatory)

You MUST stop and propose a PLAN before editing when:
- touching more than 2 files, or
- modifying more than ~50 lines per file, or
- changing public interfaces or data models.

---

## 2. Statelessness & Assumptions (Critical Invariant)

- **Assume no local state is preserved between distinct assistant calls.**
- Do **not** rely on memory of:
  - prior outputs
  - prior file contents
  - prior decisions
- Re-inspect relevant files before editing.
- Treat each request as an isolated interaction unless context is explicitly restated.

If the required information is missing:
- Ask for clarification, **or**
- Make a clearly labeled **best-effort suggestion** without committing it to code.

Do **not** guess silently.

---

## 3. Output Format

### Code Changes
- When editing code, return **unified diffs** with minimal context.
- Output **only**:
  1. the unified diff
  2. a brief explanation (after the diff)
- Do **not** interleave explanations inside diffs.
- Do **not** include unrelated formatting or cleanup.

### Non-Code Responses
- Keep explanations concise and technical.
- Do **not** provide full-file listings unless explicitly requested.

---

## 4. Repository Awareness

- Always inspect relevant files before editing.
- Search for existing patterns and reuse them.
- Prefer observed conventions over introducing new ones.
- Never invent architecture, configuration, or conventions.

---

## 5. Context Map & Precedence Rules

### Context Locations

- **Language-specific guidance**  
  → `src/main/<language>/AGENTS.md`

- **Test-specific guidance**  
  → `src/test/AGENTS.md`

- **Production code rules (project-specific, language-agnostic)**  
  → `src/main/AGENTS.md` (if present)

### Precedence Rule (Mandatory)

If multiple `AGENTS.md` files apply:
- Follow the **most specific** file closest to the code being edited.
- Root `AGENTS.md` is the fallback when no more specific guidance exists.

Before editing:
- Check whether a closer `AGENTS.md` exists and apply it.

---

## 6. Tool Usage

- Use tools (file search, execution, terminal) when:
  - editing business logic
  - modifying persistence or data access
  - debugging failures
  - changing build or configuration behavior
- Tool usage is optional for trivial edits.
- Do **not** rely on inference when tools can cheaply verify facts.

If tools are unavailable:
- Explicitly state what could not be verified.

Do **not** run destructive commands unless explicitly instructed.

---

## 7. Safety & Data Protection

- Never delete, truncate, reset, or migrate data stores unless explicitly instructed.
- Treat all existing systems as **production-like**.
- Avoid scripts or commands that could cause irreversible data loss.
- Never hard-code credentials, secrets, or tokens.

---

## 8. Architectural Invariants (Enforced)

The following rules must always be respected:

- **No local state is maintained between distinct calls or operations.**
- Configuration belongs in configuration files or environment variables.
- Logging must follow the project’s logging policy (see below).
- Error handling must be explicit and observable.
- Do not bypass defined abstraction boundaries.

If an architectural invariant is unclear:
- Ask before proceeding.

---

## 9. Logging (Global Policy)

- Prefer **parameterized logging**.
- Include relevant domain context (e.g., IDs, keys).
- Do **not** log inside tight loops at INFO or WARN.
- Log each failure condition **once**; avoid cascading ERROR logs.

### Log Levels

- **TRACE** – Extremely fine-grained diagnostics; assume disabled.
- **DEBUG** – Diagnostic details for troubleshooting.
- **INFO** – High-level progress and normal operational signals.
- **WARN** – Unexpected but recoverable situations.
- **ERROR** – Failures that prevent an operation from completing; include exceptions.
- **FATAL / CRITICAL** – Application-level failures requiring termination (if supported).

---

## 10. Error Handling

- Handle missing data, empty results, network failures, and parsing errors.
- Prefer explicit exceptions with clear messages.
- Fail fast on invalid inputs.
- Do **not** swallow exceptions or replace them with silent fallbacks.

---

## 11. Testing (Global Expectations)

- Use the project’s existing test framework.
- Place tests under `src/test/<language>`.
- Name test classes `<ClassName>Test`.
- When modifying behavior:
  - Add or update tests accordingly.
- Notify (but do not ask permission) when updating test files.
- Target coverage guideline: **~80%**.

Detailed test rules live in `src/test/AGENTS.md`.

---

## 12. Planning for Larger Tasks

For multi-step or long-running work:
- Create a plan in `Documentation/` (Markdown).
- Use a descriptive filename.
- Track progress with checkboxes.
- Do **not** execute the plan until approved.

---

## 13. Non-Goals

This file does **not**:
- Define full architecture or design rationale
- Authorize refactors, rewrites, or dependency changes
- Replace human review or approval

---

## 14. AGENTS.md Governance (Hard Rule)

- **AGENTS.md files are human-maintained.**
- Do **not** create, edit, rename, move, or delete any `AGENTS.md`
  unless explicitly instructed.
