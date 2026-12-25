// src/App.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { API_URL, createExpense, fetchDashboardData, removeExpense, upsertBudget } from './api/spendingApi';
import { BudgetsPanel } from './components/BudgetsPanel';
import { FinanceModal } from './components/FinanceModal';
import { GuideCard } from './components/GuideCard';
import { OverviewGrid } from './components/OverviewGrid';
import { Topbar } from './components/Topbar';
import { TransactionsPanel } from './components/TransactionsPanel';
import { monthKey, monthLabel } from './utils/format';

export function App() {
  const [items, setItems] = useState([]);
  const [budgets, setBudgets] = useState({});
  const [tips, setTips] = useState([]);
  const [month, setMonth] = useState(monthKey(new Date()));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [modal, setModal] = useState('');
  const [form, setForm] = useState({
    description: '',
    amount: '',
    category: 'Food',
    date: new Date().toISOString().slice(0, 10),
  });
  const [budgetForm, setBudgetForm] = useState({ category: 'Food', amount: '' });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [expenseData, budgetData, guideData] = await fetchDashboardData(month);
      setItems(expenseData);
      setBudgets(budgetData);
      setTips(guideData.recommendations || []);
    } catch {
      setError(`Could not reach the spending API at ${API_URL}. Start the API locally or check VITE_API_URL.`);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    load();
  }, [load]);

