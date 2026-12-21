from datetime import date
import sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title='Spending Tracker API')
app.add_middleware(CORSMiddleware, allow_origins=['http://localhost:5173'], allow_methods=['*'], allow_headers=['*'])
DB='spending.db'
def connect():
    c=sqlite3.connect(DB); c.row_factory=sqlite3.Row; return c
with connect() as c:
    c.execute('CREATE TABLE IF NOT EXISTS expenses(id INTEGER PRIMARY KEY, description TEXT NOT NULL, amount REAL NOT NULL, category TEXT NOT NULL, date TEXT NOT NULL)')
    c.execute('CREATE TABLE IF NOT EXISTS budgets(category TEXT PRIMARY KEY, amount REAL NOT NULL)')
class Expense(BaseModel):
    description:str=Field(min_length=1,max_length=80); amount:float=Field(gt=0); category:str; date:date
class Budget(BaseModel): amount:float=Field(ge=0)
@app.get('/expenses')
def list_expenses():
    with connect() as c: return [dict(r) for r in c.execute('SELECT * FROM expenses ORDER BY date,id')]
@app.post('/expenses')
def add_expense(x:Expense):
    with connect() as c:
        cur=c.execute('INSERT INTO expenses(description,amount,category,date) VALUES(?,?,?,?)',(x.description.strip(),x.amount,x.category,x.date.isoformat())); return {'id':cur.lastrowid}
@app.delete('/expenses/{item_id}')
def delete_expense(item_id:int):
    with connect() as c:
        cur=c.execute('DELETE FROM expenses WHERE id=?',(item_id,))
        if not cur.rowcount: raise HTTPException(404,'Expense not found')
    return {'deleted':True}
@app.get('/budgets')
def get_budgets():
    with connect() as c: return {r['category']:r['amount'] for r in c.execute('SELECT * FROM budgets')}
@app.put('/budgets/{category}')
def set_budget(category:str,x:Budget):
    with connect() as c: c.execute('INSERT OR REPLACE INTO budgets VALUES(?,?)',(category,x.amount))
    return {'category':category,'amount':x.amount}
@app.get('/recommendations')
def recommendations():
    month=date.today().strftime('%Y-%m'); tips=[]
    with connect() as c:
        rows=c.execute('SELECT category,SUM(amount) spent FROM expenses WHERE substr(date,1,7)=? GROUP BY category',(month,)).fetchall()
        budgets={r['category']:r['amount'] for r in c.execute('SELECT * FROM budgets')}
    for r in rows:
        spent=r['spent']; limit=budgets.get(r['category'],0)
        if limit and spent>=limit: tips.append(f"{r['category']} is at or above your monthly budget ({spent:.0f} of {limit:.0f} KSh). Consider pausing non-essential spending in this category.")
        elif limit and spent/limit>=.75: tips.append(f"You have used {spent/limit:.0%} of your {r['category']} budget. Check what remains before spending more.")
    if not tips and rows: tips.append('Keep recording purchases through the month. Reviewing small, frequent expenses can reveal where you have room to adjust.')
    if not rows: tips.append('Start by recording expenses for a week, then set realistic limits for the categories where most of your money goes.')
    return {'recommendations':tips}
