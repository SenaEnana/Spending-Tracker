import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { API_URL, authenticate, createExpense, downloadBackup, fetchDashboardData, hasSession, removeExpense, signOut, upsertBudget } from './services/spendingApi';
import { BudgetsPanel } from './components/BudgetsPanel';
import { FinanceModal } from './components/FinanceModal';
import { GuideCard } from './components/GuideCard';
import { OverviewGrid } from './components/OverviewGrid';
import { Topbar } from './components/Topbar';
import { SignIn } from './components/SignIn';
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
    const PAGE_SIZE = 6;
    const [page, setPage] = useState(1);
    const [form, setForm] = useState({
        description: '',
        amount: '',
        category: 'Food',
        date: new Date().toISOString().slice(0, 10),
    });
    const [budgetForm, setBudgetForm] = useState({ category: 'Food', amount: '' });
    const [authenticated, setAuthenticated] = useState(hasSession());

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [expenseData, budgetData, guideData] = await fetchDashboardData(month);
            setItems(expenseData);
            setBudgets(budgetData);
            setTips(guideData.recommendations || []);
        } catch (failure) {
            if (failure.status === 401) {
                signOut();
                setAuthenticated(false);
            }
            setError(failure.status === 401
                ? 'Your session expired. Please sign in again.'
                : `Could not reach the spending API at ${API_URL}. Start the API locally or check VITE_API_URL.`);
        } finally {
            setLoading(false);
        }
    }, [month]);

    useEffect(() => {
        if (authenticated) load();
    }, [authenticated, load]);

    async function handleSignIn(email, password, createAccount) {
        await authenticate(email, password, createAccount);
        setAuthenticated(true);
    }

    function handleSignOut() {
        signOut();
        setAuthenticated(false);
        setItems([]);
        setBudgets({});
        setTips([]);
    }

    const currentItems = useMemo(() => items.filter((item) => item.date.startsWith(month)), [items, month]);
    const total = currentItems.reduce((sum, item) => sum + Number(item.amount), 0);
    const categoryTotals = currentItems.reduce((result, item) => {
        result[item.category] = (result[item.category] || 0) + Number(item.amount);
        return result;
    }, {});

    const totalPages = Math.max(1, Math.ceil(currentItems.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const pagedItems = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;
        return currentItems.slice(start, start + PAGE_SIZE);
    }, [currentItems, safePage]);

    useEffect(() => {
        setPage(1);
    }, [month]);

    const selectedDate = new Date(`${month}-01T12:00:00`);
    const elapsedDays =
        month === monthKey(new Date())
            ? new Date().getDate()
            : new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0).getDate();

    const shiftMonth = (delta) => {
        const next = new Date(`${month}-02T12:00:00`);
        next.setMonth(next.getMonth() + delta);
        setMonth(monthKey(next));
    };

    if (!authenticated || window.location.pathname === '/reset-password') {
        return <SignIn onSignIn={handleSignIn} />;
    }

    async function handleAddExpense(event) {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
            await createExpense({ ...form, amount: Number(form.amount) });
            setModal('');
            setForm({ ...form, description: '', amount: '' });
            await load();
        } catch (failure) {
            setError(failure.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleDeleteExpense(id) {
        setError('');
        try {
            await removeExpense(id);
            await load();
        } catch (failure) {
            setError(failure.message);
        }
    }

    async function handleSaveBudget(event) {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
            await upsertBudget(budgetForm.category, Number(budgetForm.amount));
            setModal('');
            await load();
        } catch (failure) {
            setError(failure.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <main className="app-shell">
            <Topbar onOpenExpenseModal={() => setModal('expense')} onBackup={async () => {
                try { await downloadBackup(); setError(''); }
                catch (failure) { setError(failure.message); }
            }} onSignOut={handleSignOut} />

            <section className="intro" id="top">
                <div>
                    <p className="eyebrow">YOUR PERSONAL FINANCE DASHBOARD</p>
                    <h1>Make room for <em>what matters.</em></h1>
                    <p className="subtitle">A clear picture of your spending, one month at a time.</p>
                </div>
                <div className="month-control">
                    <button aria-label="Previous month" onClick={() => shiftMonth(-1)}>
                        <ChevronLeft size={19} />
                    </button>
                    <span><CalendarDays size={16} /> {monthLabel(month)}</span>
                    <button aria-label="Next month" onClick={() => shiftMonth(1)}>
                        <ChevronRight size={19} />
                    </button>
                </div>
            </section>

            {error && (
                <div className="notice" role="alert">
                    <span>{error}</span>
                    <button aria-label="Dismiss error" onClick={() => setError('')}>
                        <X size={17} />
                    </button>
                </div>
            )}

            <OverviewGrid
                month={month}
                total={total}
                count={currentItems.length}
                avgDaily={total / Math.max(1, elapsedDays)}
                categoryCount={Object.keys(categoryTotals).length}
            />

            <section className="content-grid">
                <TransactionsPanel
                    items={pagedItems}
                    totalCount={currentItems.length}
                    page={safePage}
                    pageSize={PAGE_SIZE}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    loading={loading}
                    onAdd={() => setModal('expense')}
                    onDelete={handleDeleteExpense}
                />
                <div className="side-column">
                    <BudgetsPanel
                        budgets={budgets}
                        categoryTotals={categoryTotals}
                        onOpenBudgetModal={() => setModal('budget')}
                    />
                    <GuideCard loading={loading} tips={tips} />
                </div>
            </section>

            <footer>
                <span>pocketwise</span>
                <span className="footer-credit">Developed by <strong>Sena Adane</strong> in collaboration with <strong>OpenAI</strong>.</span>
            </footer>

            <FinanceModal
                mode={modal}
                saving={saving}
                form={form}
                budgetForm={budgetForm}
                onChangeForm={setForm}
                onChangeBudgetForm={setBudgetForm}
                onClose={() => setModal('')}
                onSubmitExpense={handleAddExpense}
                onSubmitBudget={handleSaveBudget}
            />
        </main>
    );
}
