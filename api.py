import os
import base64
import hashlib
import hmac
import json
import sqlite3
import time
from datetime import date, datetime, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

app = FastAPI(title="Spending Tracker API", version="1.0.0")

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


class LoginRequest(BaseModel):
    password: str = Field(min_length=1, max_length=256)


def b64url(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).decode().rstrip("=")


def auth_secret() -> bytes:
    secret = os.getenv("AUTH_SECRET", "")
    if len(secret) < 32:
        raise HTTPException(status_code=503, detail="Sign-in is not configured on the server")
    return secret.encode()


def issue_token() -> str:
    payload = b64url(json.dumps({"exp": int(time.time()) + 60 * 60 * 24 * 7}, separators=(",", ":")).encode())
    signature = b64url(hmac.new(auth_secret(), payload.encode(), hashlib.sha256).digest())
    return f"{payload}.{signature}"


def require_auth(authorization: str | None = Header(default=None)) -> None:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Sign in to continue")
    try:
        payload, signature = authorization[7:].split(".", 1)
        expected = b64url(hmac.new(auth_secret(), payload.encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(signature, expected):
            raise ValueError("Invalid signature")
        details = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
        if int(details["exp"]) <= int(time.time()):
            raise ValueError("Expired token")
    except (ValueError, KeyError, TypeError, json.JSONDecodeError):
        raise HTTPException(status_code=401, detail="Your session expired. Sign in again.")


default_origins = [
    "http://localhost:8000",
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


@app.post("/auth/login")
def login(item: LoginRequest):
    configured_password = os.getenv("APP_PASSWORD", "")
    if not configured_password:
        raise HTTPException(status_code=503, detail="Sign-in is not configured on the server")
    if not hmac.compare_digest(item.password.encode(), configured_password.encode()):
        raise HTTPException(status_code=401, detail="Incorrect password")
    return {"token": issue_token(), "expiresIn": 60 * 60 * 24 * 7}


@app.get("/expenses", dependencies=[Depends(require_auth)])
def list_expenses():
    with connect() as connection:
        return [dict(row) for row in connection.execute("SELECT * FROM expenses ORDER BY date DESC, id DESC")]


@app.post("/expenses", status_code=201, dependencies=[Depends(require_auth)])
def add_expense(item: Expense):
    with connect() as connection:
        cursor = connection.execute(
            "INSERT INTO expenses(description, amount, category, date) VALUES (?, ?, ?, ?)",
            (item.description, item.amount, item.category, item.date.isoformat()),
        )
        return {"id": cursor.lastrowid}


@app.delete("/expenses/{item_id}", dependencies=[Depends(require_auth)])
def delete_expense(item_id: int):
    with connect() as connection:
        cursor = connection.execute("DELETE FROM expenses WHERE id = ?", (item_id,))
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Expense not found")
    return {"deleted": True}


@app.get("/budgets", dependencies=[Depends(require_auth)])
def get_budgets():
    with connect() as connection:
        return {row["category"]: row["amount"] for row in connection.execute("SELECT * FROM budgets")}


@app.put("/budgets/{category}", dependencies=[Depends(require_auth)])
def set_budget(category: str, item: Budget):
    category = category.strip()
    if not category or len(category) > 40:
        raise HTTPException(status_code=422, detail="Category must be between 1 and 40 characters")
    with connect() as connection:
        connection.execute("INSERT OR REPLACE INTO budgets(category, amount) VALUES (?, ?)", (category, item.amount))
    return {"category": category, "amount": item.amount}


@app.get("/recommendations", dependencies=[Depends(require_auth)])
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


@app.get("/backup", dependencies=[Depends(require_auth)])
def download_backup():
    with connect() as connection:
        expenses = [dict(row) for row in connection.execute("SELECT * FROM expenses ORDER BY date, id")]
        budgets = {row["category"]: row["amount"] for row in connection.execute("SELECT * FROM budgets")}
    return {
        "format": "pocketwise-backup-v1",
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "expenses": expenses,
        "budgets": budgets,
    }
