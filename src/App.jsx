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

