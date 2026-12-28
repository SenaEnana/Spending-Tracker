import base64
import hashlib
import hmac
import json
import os
import re
import psycopg2
import time
from datetime import date, datetime, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

app = FastAPI(title="Spending Tracker API", version="1.1.0")


def database_path() -> Path:
    data_dir = Path(os.getenv("DATA_DIR", "."))
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir / "spending.db"


def connect() -> psycopg2.Connection:
    connection = psycopg2.connect(database_path())
    connection.row_factory = psycopg2.Row
    return connection


def initialize_database() -> None:
    with connect() as connection:
        connection.execute("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, created_at TEXT NOT NULL)")
        connection.execute("CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY, description TEXT NOT NULL, amount REAL NOT NULL, category TEXT NOT NULL, date TEXT NOT NULL)")
        expense_columns = {row["name"] for row in connection.execute("PRAGMA table_info(expenses)")}
        if "user_id" not in expense_columns:
            connection.execute("ALTER TABLE expenses ADD COLUMN user_id INTEGER REFERENCES users(id)")
        budget_columns = {row["name"] for row in connection.execute("PRAGMA table_info(budgets)")}
        if not budget_columns:
            connection.execute("CREATE TABLE budgets (user_id INTEGER NOT NULL REFERENCES users(id), category TEXT NOT NULL, amount REAL NOT NULL, PRIMARY KEY(user_id, category))")
        elif "user_id" not in budget_columns:
            connection.execute("ALTER TABLE budgets RENAME TO budgets_legacy")
            connection.execute("CREATE TABLE budgets (user_id INTEGER NOT NULL REFERENCES users(id), category TEXT NOT NULL, amount REAL NOT NULL, PRIMARY KEY(user_id, category))")


class AccountCredentials(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=10, max_length=256)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Enter a valid email address")
        return value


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


def b64url(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).decode().rstrip("=")


def auth_secret() -> bytes:
    secret = os.getenv("AUTH_SECRET", "local-development-secret-change-before-deploy")
    if len(secret) < 32:
        raise HTTPException(status_code=503, detail="Server authentication is not configured")
    return secret.encode()


def issue_token(user_id: int) -> str:
    payload = b64url(json.dumps({"uid": user_id, "exp": int(time.time()) + 60 * 60 * 24 * 7}, separators=(",", ":")).encode())
    signature = b64url(hmac.new(auth_secret(), payload.encode(), hashlib.sha256).digest())
    return f"{payload}.{signature}"


def require_auth(authorization: str | None = Header(default=None)) -> int:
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
        return int(details["uid"])
    except (ValueError, KeyError, TypeError, json.JSONDecodeError):
        raise HTTPException(status_code=401, detail="Your session expired. Sign in again.")


def password_digest(password: str) -> str:
    salt = os.urandom(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return f"{b64url(salt)}${b64url(digest)}"


def password_matches(password: str, stored: str) -> bool:
    try:
        salt_text, digest_text = stored.split("$", 1)
        salt = base64.urlsafe_b64decode(salt_text + "=" * (-len(salt_text) % 4))
        expected = base64.urlsafe_b64decode(digest_text + "=" * (-len(digest_text) % 4))
        actual = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


def account_response(user_id: int) -> dict:
    with connect() as connection:
        account = connection.execute("SELECT id, email FROM users WHERE id = ?", (user_id,)).fetchone()
    return {"token": issue_token(user_id), "expiresIn": 60 * 60 * 24 * 7, "user": dict(account)}


def create_account(credentials: AccountCredentials) -> dict:
    with connect() as connection:
        try:
            cursor = connection.execute(
                "INSERT INTO users(email, password_hash, created_at) VALUES (%s, %s, %s)",
                (credentials.email, password_digest(credentials.password), datetime.now(timezone.utc).isoformat()),
            )
        except psycopg2.IntegrityError:
            raise HTTPException(status_code=409, detail="An account with this email already exists")
        user_id = cursor.lastrowid
        if connection.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 1:
            connection.execute("UPDATE expenses SET user_id = ? WHERE user_id IS NULL", (user_id,))
            legacy = connection.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='budgets_legacy'").fetchone()
            if legacy:
                connection.execute("INSERT OR REPLACE INTO budgets(user_id, category, amount) SELECT ?, category, amount FROM budgets_legacy", (user_id,))
    return account_response(user_id)


default_origins = ["http://localhost:5173"]
origins = [origin.strip().rstrip("/") for origin in os.getenv("CORS_ORIGINS", ",".join(default_origins)).split(",") if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["*"], allow_headers=["*"])


@app.on_event("startup")
def startup() -> None:
    initialize_database()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/auth/register", status_code=201)
def register(credentials: AccountCredentials):
    return create_account(credentials)


@app.post("/auth/login")
def login(credentials: AccountCredentials):
    with connect() as connection:
        user = connection.execute("SELECT id, password_hash FROM users WHERE email = ?", (credentials.email,)).fetchone()
    if not user or not password_matches(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    return account_response(user["id"])


@app.get("/auth/me")
def current_user(user_id: int = Depends(require_auth)):
    with connect() as connection:
        user = connection.execute("SELECT id, email FROM users WHERE id = ?", (user_id,)).fetchone()
    if not user:
        raise HTTPException(status_code=401, detail="Account not found")
    return dict(user)


@app.get("/expenses")
def list_expenses(user_id: int = Depends(require_auth)):
    with connect() as connection:
        return [dict(row) for row in connection.execute("SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC, id DESC", (user_id,))]


@app.post("/expenses", status_code=201)
def add_expense(item: Expense, user_id: int = Depends(require_auth)):
    with connect() as connection:
        cursor = connection.execute("INSERT INTO expenses(description, amount, category, date, user_id) VALUES (%s, %s, %s, %s, %s)", (item.description, item.amount, item.category, item.date.isoformat(), user_id))
        return {"id": cursor.lastrowid}


@app.delete("/expenses/{item_id}")
def delete_expense(item_id: int, user_id: int = Depends(require_auth)):
    with connect() as connection:
        cursor = connection.execute("DELETE FROM expenses WHERE id = ? AND user_id = ?", (item_id, user_id))
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Expense not found")
    return {"deleted": True}


@app.get("/budgets")
def get_budgets(user_id: int = Depends(require_auth)):
    with connect() as connection:
        return {row["category"]: row["amount"] for row in connection.execute("SELECT category, amount FROM budgets WHERE user_id = ?", (user_id,))}


@app.put("/budgets/{category}")
def set_budget(category: str, item: Budget, user_id: int = Depends(require_auth)):
    category = category.strip()
    if not category or len(category) > 40:
        raise HTTPException(status_code=422, detail="Category must be between 1 and 40 characters")
    with connect() as connection:
        connection.execute("INSERT OR REPLACE INTO budgets(user_id, category, amount) VALUES (%s, %s, %s)", (user_id, category, item.amount))
    return {"category": category, "amount": item.amount}


@app.get("/recommendations")
def recommendations(month: str | None = None, user_id: int = Depends(require_auth)):
    selected_month = month or date.today().strftime("%Y-%m")
    try:
        date.fromisoformat(f"{selected_month}-01")
        if len(selected_month) != 7:
            raise ValueError("Invalid month")
    except ValueError as error:
        raise HTTPException(status_code=422, detail="Month must use YYYY-MM format") from error
    with connect() as connection:
        rows = connection.execute("SELECT category, SUM(amount) AS spent FROM expenses WHERE user_id = ? AND substr(date, 1, 7) = ? GROUP BY category ORDER BY spent DESC", (user_id, selected_month)).fetchall()
        budgets = {row["category"]: row["amount"] for row in connection.execute("SELECT category, amount FROM budgets WHERE user_id = ?", (user_id,))}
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


@app.get("/backup")
def download_backup(user_id: int = Depends(require_auth)):
    with connect() as connection:
        expenses = [dict(row) for row in connection.execute("SELECT id, description, amount, category, date FROM expenses WHERE user_id = ? ORDER BY date, id", (user_id,))]
        budgets = {row["category"]: row["amount"] for row in connection.execute("SELECT category, amount FROM budgets WHERE user_id = ?", (user_id,))}
        user = connection.execute("SELECT email FROM users WHERE id = ?", (user_id,)).fetchone()
    return {"format": "pocketwise-backup-v1", "createdAt": datetime.now(timezone.utc).isoformat(), "account": user["email"], "expenses": expenses, "budgets": budgets}
