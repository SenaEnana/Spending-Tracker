# Project notes for coding agents

## Architecture

- Frontend: React + Vite. `src/App.jsx` owns dashboard state; reusable UI lives in `src/components/`; API calls live in `src/services/spendingApi.js`.
- Backend: FastAPI in `api.py`.
- Database: PostgreSQL via `psycopg2`. The API reads `DATABASE_URL` and creates the `users`, `expenses`, and `budgets` tables at startup.
- Hosting: Vercel for the frontend and Render for the API. `render.yaml` creates the Render web service, but the PostgreSQL database must be provisioned separately.

## Important rules

- Keep secrets out of source control. `DATABASE_URL` and `AUTH_SECRET` belong in backend environment variables; `VITE_API_URL` is a frontend build variable.
- Preserve account isolation. Protected API handlers must use `Depends(require_auth)` and scope every user-owned query by the authenticated `user_id`.
- Use PostgreSQL `%s` placeholders for query values. Do not interpolate user input into SQL.
- Keep the browser API base URL configurable through `VITE_API_URL`.
- Registration is open and email verification is currently disabled. Passwords must remain at least 10 characters.
- The dashboard backup is a manual per-account JSON export.

## Useful commands

- Frontend development: `npm run dev`
- Frontend production build: `npm run build`
- API development: `python -m uvicorn api:app --reload`
- Python syntax check: `python -m py_compile api.py`

There is no dedicated test script in `package.json` at present.
