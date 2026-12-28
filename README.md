# Pocketwise

A spending tracker with account sign-in, monthly summaries, category budgets, and downloadable backups. Built with React, FastAPI, and SQLite.

## Run locally

```bash
npm install
python -m pip install -r requirements.txt
```

Start the API in one terminal and the frontend in another:

```bash
python -m uvicorn api:app --reload
npm run dev
```

Open the Vite URL shown in the terminal. The API uses `http://localhost:8000` by default. Create an account from the sign-in page; passwords must be at least 10 characters.

## Deploy

1. Push the project to GitHub.
2. Create a Render Blueprint from the repository. It uses `render.yaml` to configure the API and persistent SQLite disk.
3. On Render, set `CORS_ORIGINS` to your Vercel site URL. Keep the generated `AUTH_SECRET` private.
4. Import the repository into Vercel and set `VITE_API_URL` to the Render API URL.
5. Deploy the frontend and register your account.

The Render Starter service and persistent disk are paid. The local `spending.db` is not uploaded, so hosted data starts empty unless you migrate it separately.

## Backups

Use **Backup** in the dashboard to download your expenses and budgets as JSON. This is a manual backup; save the file somewhere safe.

Email verification is not enabled. Recommendations are simple budget reminders, not financial advice.

## Author
Sena Adane
