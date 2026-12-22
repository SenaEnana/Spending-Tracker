// src/components/BudgetsPanel.jsx
import { Plus } from 'lucide-react';
import { cash } from '../utils/format';

export function BudgetsPanel({ budgets, categoryTotals, onOpenBudgetModal }) {
  const entries = Object.entries(budgets).sort(([a], [b]) => a.localeCompare(b));
  return (

  );
}