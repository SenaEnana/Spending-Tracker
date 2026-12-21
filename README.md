# Spending Tracker

Small full-stack starter: React + Vite frontend, Python FastAPI API, and SQLite storage.

## Run locally

1. Install Node.js and Python if needed.
2. In this folder, open a terminal and install frontend packages: `npm install`
3. In a second terminal, install API packages: `python -m pip install -r requirements.txt`
4. Start the API: `python -m uvicorn api:app --reload`
5. Start the frontend: `npm run dev`
6. Open the local URL Vite prints (usually `http://localhost:5173`).

Expenses and category budgets are stored in `spending.db` on this computer. Guidance is rule-based and compares monthly spending with budgets; it is not personalized financial advice. This is a local development version, not yet deployed publicly.
