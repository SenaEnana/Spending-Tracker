// src/components/FinanceModal.jsx
import { Check, X } from 'lucide-react';
import { CATEGORIES } from '../utils/format';

export function FinanceModal({
  mode,
  saving,
  form,
  budgetForm,
  onChangeForm,
  onChangeBudgetForm,
  onClose,
  onSubmitExpense,
  onSubmitBudget,
}) {
  if (!mode) return null;
  const isExpense = mode === 'expense';
  return (
   
  );
}