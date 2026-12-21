# Pocketwise Spending Tracker

A private spending dashboard for tracking expenses by month, setting category budgets, and getting simple budget reminders. The frontend is React + Vite, the API is FastAPI, and the database is SQLite.

## Run locally

1. Install Node.js and Python 3.11 or newer.
2. Install dependencies: `npm install` and `python -m pip install -r requirements.txt`.
3. Copy `.env.example` to `.env.local` if you need to change the local API URL. The default is `http://localhost:8000`.
4. In one terminal run `python -m uvicorn api:app --reload`.
5. In another terminal run `npm run dev` and open the Vite URL (usually `http://localhost:5173`).

The API creates `spending.db` in the current directory by default. For a different location, set `DATA_DIR` to a directory the process can write to.

## Deploy the API to Render

1. Push this project to a Git repository and create a new Blueprint on Render from that repository. Render reads `render.yaml` to create the API service and its persistent disk.
2. Set the service environment variable `CORS_ORIGINS` to the exact Vercel production URL, for example `https://your-project.vercel.app`. Add a comma-separated list if you also use a custom domain.
3. Deploy and confirm the service health check at `/health` returns `{"status":"ok"}`.

The Blueprint uses a Render Starter web service and a 1 GB persistent disk so SQLite data survives service restarts. These are paid Render resources. The disk is mounted at `/var/data`, and the API stores `spending.db` there.

## Deploy the frontend to Vercel

1. Import the same repository into Vercel. The default Vite build command is `npm run build`, and the output directory is `dist`.
2. Add the environment variable `VITE_API_URL` with the full Render service origin, such as `https://pocketwise-api.onrender.com` (no trailing slash).
3. Deploy. If you change the Vercel domain, update `CORS_ORIGINS` on Render and redeploy the API.

`vercel.json` routes frontend paths back to the app entry point. The browser calls the API directly; do not add `/api` to `VITE_API_URL`.

## Data and guidance

The existing local `spending.db` is not uploaded by deployment, and the hosted database starts empty. If you need the expenses already on your computer, export/import them before relying on the hosted instance. Keep a separate backup of the SQLite file. Anyone who can reach the deployed site can use its API; this version does not include user accounts or sign-in, so deploy it only to a URL you are comfortable sharing. Recommendations are rule-based reminders, not personalized financial advice.


<!-- Will be fixed in the final steps  -->