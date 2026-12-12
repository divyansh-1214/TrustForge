---
name: trustforge-project-discovery
description: Extract an accurate working map of the TrustForge repository before making changes, using Graphify artifacts, repository documentation, service manifests, schemas, entry points, and focused validation.
---

# TrustForge Project Discovery

Use this skill at the beginning of work in the TrustForge repository, especially when the requested change does not identify a specific service or when the repository may have changed since its Graphify report was generated.

## Discovery workflow

1. Establish repository state without changing files:
   - Read the root `readme.md` and any applicable `AGENTS.md`, `CLAUDE.md`, or service README files.
   - Run `git --no-optional-locks status --short` and `git --no-pager log -1 --oneline` when terminal access is available.
   - Treat existing user modifications as protected; do not overwrite or revert them.

2. Use `graphify-out/` as a navigation aid, not as the sole source of truth:
   - Read `graphify-out/GRAPH_REPORT.md` first.
   - Check the report's recorded commit against the current commit. If stale, run `graphify update .` only when Graphify is available and the user has not asked to preserve generated artifacts.
   - Use `graphify-out/graph.json` or targeted repository searches to follow important hubs, communities, isolated nodes, and inferred edges.
   - Record any Graphify knowledge gaps or stale-data caveats in the working summary.

3. Identify service boundaries and runtime contracts:
   - Backend: inspect `backend/package.json`, `backend/src/server.ts`, `backend/src/openapi.ts`, `backend/prisma/schema.prisma`, and relevant feature route/service files.
   - AI service: inspect `backend-ai/pyproject.toml` or `requirements.txt`, `backend-ai/server.py`, `backend-ai/app/schemas.py`, detector/masking modules, workflow modules, and tests.
   - Frontend: inspect `frontend/package.json`, `frontend/app/`, `frontend/services/`, hooks, and local instruction files.
   - Follow environment variables and API URLs across service boundaries; never read or expose secret values from `.env` files.

4. Build a concise project map containing:
   - What each service does and how it communicates with the others.
   - Main entry points, important data models, route groups, and test/build commands.
   - Existing implementation gaps, compatibility aliases, and known limitations documented by the repository.
   - The smallest set of files likely to change for the requested work.

5. Validate before implementation:
   - Prefer focused checks for the target service: TypeScript build or Prisma validation for backend, frontend lint/build, and pytest or an equivalent test command for the AI service.
   - If dependencies, databases, credentials, or external services are unavailable, report that explicitly instead of pretending validation passed.
   - Inspect diagnostics for files changed during the task and fix only issues caused by the work.

## Working rules

- Keep Graphify-generated files as evidence/navigation unless the task explicitly asks to regenerate or modify them.
- Separate verified facts from inferences. Cite project-relative paths in summaries.
- Prefer existing patterns and dependencies. Do not add a dependency until the current architecture cannot support the requirement.
- Preserve API and schema invariants, especially organization/project ownership, UUID validation, secret redaction, and immutable audit records.
- For AI masking, preserve the mask/unmask mapping contract and call out its current in-memory limitations.
- After discovery, begin the requested implementation directly when the task is sufficiently specified; ask a focused clarification only when proceeding would risk changing the wrong service or contract.

## Expected discovery summary

Return a short summary with these headings:

- **Repository state**: current commit, dirty files, and Graphify freshness.
- **Architecture**: frontend, backend, AI service, and integration points.
- **Relevant code**: files and symbols for the requested change.
- **Validation**: checks run and their results or blockers.
- **Next action**: the concrete implementation step to take.
