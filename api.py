import os
import sqlite3
from datetime import date
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Spending Tracker API", version="1.0.0")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=[
#         "https://super-duper-computing-machine-44rqpx64jgr2jrrw-5173.app.github.dev",
#         "http://localhost:8000",
#     ],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

def database_path() -> Path:
    data_dir = Path(os.getenv("DATA_DIR", "."))
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir / "spending.db"


def connect() -> sqlite3.Connection:
    connection = sqlite3.connect(database_path())
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database() -> None:
    with connect() as connection:
        connection.execute(
            "CREATE TABLE IF NOT EXISTS expenses ("
            "id INTEGER PRIMARY KEY, description TEXT NOT NULL, amount REAL NOT NULL, "
            "category TEXT NOT NULL, date TEXT NOT NULL)"
        )
        connection.execute(
            "CREATE TABLE IF NOT EXISTS budgets (category TEXT PRIMARY KEY, amount REAL NOT NULL)"
        )


class Expense(BaseModel):
    description: str = Field(min_length=1, max_length=80)
    amount: float = Field(gt=0, le=1_000_000_000)
    category: str = Field(min_length=1, max_length=40)
    date: date

    @field_validator("description", "category")
    @classmethod
    def strip_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be blank")
        return value


class Budget(BaseModel):
    amount: float = Field(ge=0, le=1_000_000_000)


default_origins = [
    "https://super-duper-computing-machine-44rqpx64jgr2jrrw-5173.app.github.dev",
    "http://localhost:5173",
]
env_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]
origins = env_origins or default_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    initialize_database()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/expenses")
def list_expenses():
    with connect() as connection:
        return [dict(row) for row in connection.execute("SELECT * FROM expenses ORDER BY date DESC, id DESC")]


@app.post("/expenses", status_code=201)
def add_expense(item: Expense):
    with connect() as connection:
        cursor = connection.execute(
            "INSERT INTO expenses(description, amount, category, date) VALUES (?, ?, ?, ?)",
            (item.description, item.amount, item.category, item.date.isoformat()),
        )
        return {"id": cursor.lastrowid}


@app.delete("/expenses/{item_id}")
def delete_expense(item_id: int):
    with connect() as connection:
        cursor = connection.execute("DELETE FROM expenses WHERE id = ?", (item_id,))
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Expense not found")
    return {"deleted": True}


@app.get("/budgets")
def get_budgets():
    with connect() as connection:
        return {row["category"]: row["amount"] for row in connection.execute("SELECT * FROM budgets")}


@app.put("/budgets/{category}")
def set_budget(category: str, item: Budget):
    category = category.strip()
    if not category or len(category) > 40:
        raise HTTPException(status_code=422, detail="Category must be between 1 and 40 characters")
    with connect() as connection:
        connection.execute("INSERT OR REPLACE INTO budgets(category, amount) VALUES (?, ?)", (category, item.amount))
    return {"category": category, "amount": item.amount}


@app.get("/recommendations")
def recommendations(month: str | None = None):
    selected_month = month or date.today().strftime("%Y-%m")
    if len(selected_month) != 7 or selected_month[4] != "-":
        raise HTTPException(status_code=422, detail="Month must use YYYY-MM format")
    try:
        date.fromisoformat(f"{selected_month}-01")
    except ValueError as error:
        raise HTTPException(status_code=422, detail="Month must use YYYY-MM format") from error

    with connect() as connection:
        rows = connection.execute(
            "SELECT category, SUM(amount) AS spent FROM expenses "
            "WHERE substr(date, 1, 7) = ? GROUP BY category ORDER BY spent DESC",
            (selected_month,),
        ).fetchall()
        budgets = {row["category"]: row["amount"] for row in connection.execute("SELECT * FROM budgets")}

    tips = []
    for row in rows:
        spent = row["spent"]
        limit = budgets.get(row["category"], 0)
        if limit and spent >= limit:
            tips.append(f"{row['category']} is at or above its monthly budget ({spent:,.0f} of {limit:,.0f} ETB).")
        elif limit and spent / limit >= 0.75:
            tips.append(f"You have used {spent / limit:.0%} of your {row['category']} budget. Check what remains before spending more.")
    if not tips and rows:
        tips.append("Keep recording purchases through the month to see where you have room to adjust.")
    if not rows:
        tips.append("Start by recording expenses for this month, then set realistic limits for your spending categories.")
    return {"recommendations": tips}
