# Spending Tracker - Codex Evidence Pack

**Generated:** 2026-12-26 (UTC)  
**Project:** Pocketwise Spending Tracker  
**Repository:** [SenaEnana/Spending-Tracker](https://github.com/SenaEnana/Spending-Tracker)  
**Current branch:** `main`  
**Working tree at generation:** clean; `main` matches `origin/main`

## Purpose and evidence limits

This pack records the visible project work and outcomes from the Codex conversation, plus the repository state checked while creating it. It is a concise activity record, not a full platform audit log or a verbatim transcript.

The session does not expose exact per-message timestamps, per-turn token counts, hidden reasoning effort, or a complete export of every intermediate assistant message. Those values are marked unavailable below rather than estimated. Only user-visible decisions and project actions are summarized; private reasoning is not included.

## Project state

The project is a React + Vite frontend with a FastAPI backend and PostgreSQL storage. Account records, expenses, and budgets are scoped by user. The UI includes monthly summaries, transaction pagination, budget progress, recommendations, account registration/login, and a manual per-account JSON backup.

The current sign-in screen has no email verification and no forgot-password option. Password recovery was explored, then removed because outbound email could not be configured without a verified sender domain. The current repository contains no Resend reset-email configuration.

### Deployment configuration found

- Vercel frontend: `https://pocket-wise-zeta.vercel.app/` (provided by the user and reviewed in a browser).
- Frontend API configuration: `.env.example` and the frontend service point to `https://pocket-wise-antq.onrender.com`.
- Render API blueprint: `render.yaml` specifies a Python web service, `DATABASE_URL`, a generated `AUTH_SECRET`, and `CORS_ORIGINS`.
- The Render blueprint does not provision PostgreSQL; a database and its connection string must be configured separately.
- `vercel.json` routes app paths to `index.html`.
- Email verification is off. JSON backup is manual. Existing local SQLite data is not migrated to PostgreSQL by this setup.

## Work and conversation record

The following entries summarize the user request and the resulting visible work. Individual message timestamps are unavailable.

1. **Project overview.** The user asked for an explanation of the project. The repository was inspected and described as a React/Vite + FastAPI + SQLite app with expense and budget endpoints.
2. **Upgrade and deployment direction.** The user chose Vercel for the frontend and Render for the backend. Deployment configuration and a more complete dashboard were prepared.
3. **Dashboard update.** The UI gained monthly navigation and summaries, category counts, transaction entry/deletion, budget setup/progress, and a modular layout. The palette was changed to indigo with light green accents.
4. **Read-only review requests.** The user requested multiple no-edit reviews. Project structure, changes, branches, and deployment details were inspected and reported without file changes during those requests.
5. **Account access and backup.** A registration/login flow, signed expiring sessions, user-scoped API access, and a manual JSON backup download were added. A 503 issue was traced to missing authentication configuration; registration replaced the original shared-password approach.
6. **Email verification discussion.** Resend and the need for a verified sending domain were discussed. The user chose to leave email verification out until a domain is available.
7. **PostgreSQL and project docs.** The repository later moved to PostgreSQL. README and `AGENTS.md` were updated to document the current architecture and setup. The README author credit is Sena Adane.
8. **Sign-in and footer polish.** Sign-in field spacing/placeholders were adjusted. The footer credit was updated to “Developed by Sena Adane in collaboration with OpenAI,” with improved contrast and bold names.
9. **Password recovery attempt.** A Resend-backed password reset flow was added, then removed when the user confirmed there was no verified sending domain. Its routes, UI controls, Render variables, and README instructions were removed. This leaves no broken forgot-password action in the current source.
10. **Live site check.** The public Vercel URL showed the sign-in screen; no browser console errors were observed during that inspection. The authenticated dashboard was not inspected because no account credentials were supplied.
11. **Final docs and evidence request.** The README was aligned to PostgreSQL and deployment configuration, and this evidence pack was generated.

## Pull request history

Local Git history on `main` contains merge commits for PRs **#1 through #15**. The latest merge is PR #15 (`feat/add-forgot-password`); a later commit removed that feature after the user decided to defer email sending. PR #14 introduced the PostgreSQL database structure. PR #12 added transaction pagination. PR #13 is the issue-checking fix.

The merge commits establish that these PRs were merged into the local/current `main` history. Per-PR review discussions and CI/check results were not available from the connected tooling during this evidence pass, so this pack does not claim that every PR check passed.

## Verification and capabilities used

- Project files and Git history were read using shell/file tools; code and documentation changes were made in the shared workspace.
- `npm run build` succeeded after the account, sign-in, layout, and forgot-password removal changes. Vite emitted two non-fatal `lucide-react` module-directive notices.
- `python -m py_compile api.py` succeeded after backend auth, PostgreSQL, and forgot-password removal changes.
- `git diff --check` passed during final changes.
- The live Vercel sign-in page was inspected with browser automation; it rendered and had no captured console errors at the time of inspection.
- Current repository state was read with Git status, log, branch, and configuration inspection.
- Web search was used to confirm Resend’s sender-domain requirement and email sending constraints.
- No sub-agents were used. No deployment was launched by Codex in this recorded work; hosting configuration is present, and the user indicated they would redeploy the backend.

## Runtime metadata available

| Field | Evidence |
| --- | --- |
| Assistant identity | Codex based on GPT-6, according to the session configuration |
| Model identifier for each individual turn | Not exposed |
| Reasoning effort per turn | Not exposed |
| Exact input/output token counts per turn | Not exposed |
| Exact timestamps for each chat message | Not exposed |
| Evidence pack generation time | 2026-12-26 14:33 UTC |
| Project directory | `C:\projects\Spending-Tracker` |
| User-selected hosts | Vercel frontend; Render API |

## Current operational notes

Before relying on the hosted app, confirm in Render that `DATABASE_URL`, `AUTH_SECRET`, and `CORS_ORIGINS` are set correctly, and confirm the PostgreSQL database is running. The frontend API origin must match the Render service. Email verification and password recovery remain intentionally absent. Users should download and store JSON backups manually.

