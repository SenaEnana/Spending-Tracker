# Pocketwise Spending Tracker

A React and FastAPI app for tracking expenses, setting monthly budgets, and downloading account backups. PostgreSQL stores accounts, expenses, and budgets. Each account sees its own data.

## Project layout

- `src/App.jsx` — dashboard state and page layout
- `src/components/` — sign-in, transactions, budgets, summary, and guide UI
- `src/services/spendingApi.js` — frontend API requests
- `src/style.css` — application styles
- `api.py` — FastAPI routes, authentication, and PostgreSQL access
- `render.yaml` — Render API service configuration
- `vercel.json` — frontend route fallback for Vercel

## Run locally

Install Node.js, Python 3.11+, and PostgreSQL. Create a PostgreSQL database, then configure the backend environment in a root `.env` file:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
AUTH_SECRET=replace-with-a-random-secret-of-at-least-32-characters
CORS_ORIGINS=http://localhost:5173
```

Install dependencies:

```bash
npm install
python -m pip install -r requirements.txt
```

Run the API and frontend in separate terminals:

```bash
python -m uvicorn api:app --reload
npm run dev
```

Open the Vite URL printed in the terminal. Set `VITE_API_URL` in `.env.local` to `http://localhost:8000` for local development. The checked-in `.env.example` points at the current Render API.

Register with an email and a password of at least 10 characters. Email verification is not enabled. The API creates its PostgreSQL tables when it starts.

## Deploy

1. Create a PostgreSQL database and copy its connection string.
2. Create a Render Blueprint from this repository. In the `pocketwise-api` service, set `DATABASE_URL` to the connection string and `CORS_ORIGINS` to the exact Vercel site origin, such as `https://your-app.vercel.app`. Render generates `AUTH_SECRET` from `render.yaml`.
3. Set `APP_URL` to the Vercel site origin. To enable password reset email, set `RESEND_API_KEY` and `EMAIL_FROM` to a sender on a domain verified in Resend. Without these email settings, password reset requests report that the mail service is not configured.
4. Deploy the Render API and check that `/health` returns `{"status":"ok"}`.
5. Import the repository into Vercel. Set `VITE_API_URL` to the Render API origin, then deploy the frontend.

The Render Blueprint creates the API service, but does not create the PostgreSQL database. The configured Render Starter web service is paid. The local SQLite file from earlier versions is not used or migrated by this PostgreSQL setup.

## Backups

Use **Backup** in the dashboard to download that account’s expenses and budgets as JSON. This is a manual export; save the file somewhere safe.

## Password recovery

The sign-in page can email a one-hour password reset link through Resend. Configure `RESEND_API_KEY`, `EMAIL_FROM`, and `APP_URL` on Render. Resend requires a verified sending domain to deliver to users; until those settings are ready, users cannot complete password recovery by email.

Recommendations are simple budget reminders, not financial advice.

## Author

Sena Adane
