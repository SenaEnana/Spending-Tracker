# Pocketwise Spending Tracker

A private spending dashboard for tracking expenses by month, setting category budgets, and getting simple budget reminders. The frontend is React + Vite, the API is FastAPI, and the database is SQLite.

## Run locally

1. Install Node.js and Python 3.11 or newer.
2. Install dependencies: `npm install` and `python -m pip install -r requirements.txt`.
3. Copy `.env.example` to `.env.local` if you need to change the local API URL. The default is `http://localhost:8000`.
4. In one terminal run `python -m uvicorn api:app --reload`.
5. In another terminal run `npm run dev` and open the Vite URL (usually `http://localhost:5173`).

The API uses a development-only signing secret when `AUTH_SECRET` is unset. Render supplies a generated secret in production.

The API creates `spending.db` in the current directory by default. For a different location, set `DATA_DIR` to a directory the process can write to.

## Deploy the API to Render

1. Push this project to a Git repository and create a new Blueprint on Render from that repository. Render reads `render.yaml` to create the API service and its persistent disk.
2. Render generates `AUTH_SECRET` for signing sessions. Keep it secret and do not put it in the frontend environment.
3. Set `CORS_ORIGINS` to the exact Vercel production URL, for example `https://your-project.vercel.app`. Add a comma-separated list if you also use a custom domain.
4. Deploy and confirm the service health check at `/health` returns `{"status":"ok"}`.

The Blueprint uses a Render Starter web service and a 1 GB persistent disk so SQLite data survives service restarts. These are paid Render resources. The disk is mounted at `/var/data`, and the API stores `spending.db` there.

## Deploy the frontend to Vercel

1. Import the same repository into Vercel. The default Vite build command is `npm run build`, and the output directory is `dist`.
2. Add the environment variable `VITE_API_URL` with the full Render service origin, such as `https://pocketwise-api.onrender.com` (no trailing slash).
3. Deploy. If you change the Vercel domain, update `CORS_ORIGINS` on Render and redeploy the API.

`vercel.json` routes frontend paths back to the app entry point. The browser calls the API directly; do not add `/api` to `VITE_API_URL`.

## Sign-in and backups

Create an account with an email address and password of at least 10 characters, then sign in with those credentials. Each account has separate expenses, budgets, recommendations, and backups. Sessions expire after seven days and are kept in browser session storage. `/health` remains public for hosting checks. The first account created on an existing database receives any legacy expenses and budgets that had no account owner.

Use the **Backup** button in the dashboard to download a JSON file containing all expenses and budgets. Save that file somewhere safe. This is a manual export; it does not create scheduled offsite backups.

## Data and guidance

The existing local `spending.db` is not uploaded by deployment, and the hosted database starts empty. If you need the expenses already on your computer, export/import them before relying on the hosted instance. Recommendations are rule-based reminders, not personalized financial advice.


<!-- Will be fixed in the final steps  -->
