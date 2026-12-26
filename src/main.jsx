// src/main.jsx
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './style.css';

createRoot(document.getElementById('root')).render(<App />);


// import React, { useCallback, useEffect, useMemo, useState } from 'react';
// import { createRoot } from 'react-dom/client';
// import { ArrowDownLeft, ArrowUpRight, CalendarDays, Check, ChevronLeft, ChevronRight, CircleDollarSign, Plus, Trash2, Wallet, X } from 'lucide-react';
// import './style.css';

// const API = (import.meta.env.VITE_API_URL || 'https://super-duper-computing-machine-44rqpx64jgr2jrrw-8000.app.github.dev').replace(/\/$/, '');
// const CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Health', 'Home', 'Education', 'Other'];
// const cash = value => `ETB ${Number(value || 0).toLocaleString('en-ET', { maximumFractionDigits: 2 })}`;
// const monthKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
// const monthLabel = key => new Date(`${key}-02T12:00:00`).toLocaleDateString('en', { month: 'long', year: 'numeric' });

// async function request(path, options) {
//   const response = await fetch(`${API}${path}`, options);
//   if (!response.ok) {
//     let detail = `Request failed (${response.status})`;
//     try { detail = (await response.json()).detail || detail; } catch { /* use status message */ }
//     throw new Error(typeof detail === 'string' ? detail : 'Please check the information and try again.');
//   }
//   return response.status === 204 ? null : response.json();
// }

// function App() {
//   const [items, setItems] = useState([]);
//   const [budgets, setBudgets] = useState({});
//   const [tips, setTips] = useState([]);
//   const [month, setMonth] = useState(monthKey(new Date()));
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState('');
//   const [modal, setModal] = useState('');
//   const [form, setForm] = useState({ description: '', amount: '', category: 'Food', date: new Date().toISOString().slice(0, 10) });
//   const [budgetForm, setBudgetForm] = useState({ category: 'Food', amount: '' });

//   const load = useCallback(async () => {
//     setLoading(true);
//     setError('');
//     try {
//       const [expenseData, budgetData, guideData] = await Promise.all([
//         request('/expenses'), request('/budgets'), request(`/recommendations?month=${month}`),
//       ]);
//       setItems(expenseData);
//       setBudgets(budgetData);
//       setTips(guideData.recommendations || []);
//     } catch {
//       setError(`Could not reach the spending API at ${API}. Start the API locally or check its Render deployment and VITE_API_URL.`);
//     } finally {
//       setLoading(false);
//     }
//   }, [month]);

//   useEffect(() => { load(); }, [load]);

//   const currentItems = useMemo(() => items.filter(item => item.date.startsWith(month)), [items, month]);
//   const total = currentItems.reduce((sum, item) => sum + Number(item.amount), 0);
//   const categoryTotals = currentItems.reduce((result, item) => {
//     result[item.category] = (result[item.category] || 0) + Number(item.amount);
//     return result;
//   }, {});
//   const selectedDate = new Date(`${month}-01T12:00:00`);
//   const selectedDays = month === monthKey(new Date())
//     ? new Date().getDate()
//     : new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0).getDate();
//   const previousMonth = () => {
//     const date = new Date(`${month}-02T12:00:00`);
//     date.setMonth(date.getMonth() - 1);
//     setMonth(monthKey(date));
//   };
//   const nextMonth = () => {
//     const date = new Date(`${month}-02T12:00:00`);
//     date.setMonth(date.getMonth() + 1);
//     setMonth(monthKey(date));
//   };

//   async function addExpense(event) {
//     event.preventDefault();
//     setSaving(true);
//     setError('');
//     try {
//       await request('/expenses', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, amount: Number(form.amount) }) });
//       setModal('');
//       setForm({ ...form, description: '', amount: '' });
//       await load();
//     } catch (failure) { setError(failure.message); }
//     finally { setSaving(false); }
//   }

//   async function deleteExpense(id) {
//     setError('');
//     try { await request(`/expenses/${id}`, { method: 'DELETE' }); await load(); }
//     catch (failure) { setError(failure.message); }
//   }

//   async function saveBudget(event) {
//     event.preventDefault();
//     setSaving(true);
//     setError('');
//     try {
//       await request(`/budgets/${encodeURIComponent(budgetForm.category)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: Number(budgetForm.amount) }) });
//       setModal('');
//       await load();
//     } catch (failure) { setError(failure.message); }
//     finally { setSaving(false); }
//   }

//   return <main className="app-shell">
//     <header className="topbar">
//       <a className="brand" href="#top"><span className="brand-icon"><Wallet size={20} /></span><span>pocket<span className="brand-accent">wise</span><small>YOUR MONEY, IN FOCUS</small></span></a>
//       <div className="topbar-right"><span className="local-badge"><i /> Personal tracker</span><button className="primary-button" onClick={() => setModal('expense')}><Plus size={17} /> Add expense</button></div>
//     </header>

//     <section className="intro" id="top"><div><p className="eyebrow">YOUR PERSONAL FINANCE DASHBOARD</p><h1>Make room for <em>what matters.</em></h1><p className="subtitle">A clear picture of your spending, one month at a time.</p></div>
//       <div className="month-control"><button aria-label="Previous month" onClick={previousMonth}><ChevronLeft size={19} /></button><span><CalendarDays size={16} /> {monthLabel(month)}</span><button aria-label="Next month" onClick={nextMonth}><ChevronRight size={19} /></button></div>
//     </section>

//     {error && <div className="notice" role="alert"><span>{error}</span><button aria-label="Dismiss error" onClick={() => setError('')}><X size={17} /></button></div>}

//     <section className="overview-grid">
//       <article className="total-card"><div className="card-label"><span className="card-icon light"><CircleDollarSign size={18} /></span><span>TOTAL SPENT</span></div><strong>{loading ? '…' : cash(total)}</strong><div className="total-foot"><span>{currentItems.length} {currentItems.length === 1 ? 'transaction' : 'transactions'}</span><span className="card-period">{monthLabel(month)}</span></div><div className="decor decor-one" /><div className="decor decor-two" /></article>
//       <article className="stat-card"><div className="card-label"><span className="card-icon warm"><ArrowDownLeft size={18} /></span><span>DAILY AVERAGE</span></div><strong>{cash(total / Math.max(1, selectedDays))}</strong><p>Based on elapsed days this month</p></article>
//       <article className="stat-card"><div className="card-label"><span className="card-icon green"><ArrowUpRight size={18} /></span><span>CATEGORIES USED</span></div><strong>{Object.keys(categoryTotals).length}</strong><p>of {CATEGORIES.length} spending categories</p></article>
//     </section>

//     <section className="content-grid">
//       <article className="panel transactions-panel"><div className="panel-heading"><div><p className="eyebrow">THE DETAILS</p><h2>Recent transactions</h2></div><button className="text-button" onClick={() => setModal('expense')}><Plus size={16} /> Add new</button></div>
//         {loading ? <div className="empty-state"><span className="spinner" /> Loading transactions…</div> : currentItems.length === 0 ? <div className="empty-state"><span className="empty-icon"><Wallet size={22} /></span><b>Nothing recorded yet</b><span>Add an expense to start seeing where your money goes.</span><button className="secondary-button" onClick={() => setModal('expense')}><Plus size={16} /> Add your first expense</button></div> : <div className="transaction-list">{currentItems.map(item => <div className="transaction" key={item.id}><div className={`category-icon category-${item.category.toLowerCase().replace(/[^a-z]/g, '')}`}>{item.category.slice(0, 1)}</div><div className="transaction-info"><b>{item.description}</b><span>{item.category} <i>·</i> {new Date(`${item.date}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span></div><strong>{cash(item.amount)}</strong><button className="delete-button" aria-label={`Delete ${item.description}`} onClick={() => deleteExpense(item.id)}><Trash2 size={16} /></button></div>)}</div>}
//       </article>

//       <div className="side-column"><article className="panel budget-panel"><div className="panel-heading"><div><p className="eyebrow">A PLAN THAT FITS</p><h2>Monthly budgets</h2></div><button className="icon-button" aria-label="Set a budget" onClick={() => setModal('budget')}><Plus size={18} /></button></div>
//         {Object.keys(budgets).length ? <div className="budget-list">{Object.entries(budgets).sort(([a], [b]) => a.localeCompare(b)).map(([category, limit]) => { const spent = categoryTotals[category] || 0; const percent = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0; return <div className="budget-item" key={category}><div className="budget-label"><span>{category}</span><small>{cash(spent)} <i>of</i> {cash(limit)}</small></div><div className="progress-track"><span className={percent >= 100 ? 'over' : ''} style={{ width: `${percent}%` }} /></div></div>; })}</div> : <div className="budget-empty"><span>No budgets set yet</span><button className="text-button" onClick={() => setModal('budget')}><Plus size={15} /> Set a monthly limit</button></div>}
//       </article>
//       <article className="guide-card"><div className="guide-title"><span className="guide-spark">✳</span><div><p className="eyebrow">A GENTLE NUDGE</p><h2>Your monthly guide</h2></div></div>{loading ? <p className="guide-copy">Gathering your monthly overview…</p> : tips.map((tip, index) => <p className="guide-copy" key={index}>{tip}</p>)}<div className="guide-foot">Simple insights, for your awareness.</div></article></div>
//     </section>

//     <footer><span>pocketwise</span><span>Your entries are stored in your spending database.</span></footer>

//     {modal && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && !saving) setModal(''); }}><form className="modal" onSubmit={modal === 'expense' ? addExpense : saveBudget}><button type="button" className="modal-close" aria-label="Close" onClick={() => setModal('')}><X size={19} /></button><p className="eyebrow">{modal === 'expense' ? 'KEEP YOUR PICTURE CURRENT' : 'GIVE YOUR SPENDING A FRAME'}</p><h2>{modal === 'expense' ? 'Add an expense' : 'Set a monthly budget'}</h2>
//       {modal === 'expense' ? <><label>Description<input autoFocus required maxLength="80" placeholder="e.g. Groceries" value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label><div className="form-row"><label>Amount (ETB)<input required type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount} onChange={event => setForm({ ...form, amount: event.target.value })} /></label><label>Date<input required type="date" value={form.date} onChange={event => setForm({ ...form, date: event.target.value })} /></label></div><label>Category<select value={form.category} onChange={event => setForm({ ...form, category: event.target.value })}>{CATEGORIES.map(category => <option key={category}>{category}</option>)}</select></label></> : <><label>Category<select value={budgetForm.category} onChange={event => setBudgetForm({ ...budgetForm, category: event.target.value })}>{CATEGORIES.map(category => <option key={category}>{category}</option>)}</select></label><label>Monthly limit (ETB)<input autoFocus required type="number" min="0" step="0.01" placeholder="0.00" value={budgetForm.amount} onChange={event => setBudgetForm({ ...budgetForm, amount: event.target.value })} /></label></>}
//       <button className="primary-button submit-button" disabled={saving}>{saving ? 'Saving…' : <><Check size={17} /> {modal === 'expense' ? 'Save expense' : 'Save budget'}</>}</button>
//     </form></div>}
//   </main>;
// }

// createRoot(document.getElementById('root')).render(<App />);
