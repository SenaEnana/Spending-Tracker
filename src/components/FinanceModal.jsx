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
        <div
            className="modal-backdrop"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) onClose();
            }}
        >
            <form className="modal" onSubmit={isExpense ? onSubmitExpense : onSubmitBudget}>
                <button type="button" className="modal-close" aria-label="Close" onClick={onClose}>
                    <X size={19} />
                </button>
                <p className="eyebrow">
                    {isExpense ? 'KEEP YOUR PICTURE CURRENT' : 'GIVE YOUR SPENDING A FRAME'}
                </p>
                <h2>{isExpense ? 'Add an expense' : 'Set a monthly budget'}</h2>
                {isExpense ? (
                    <>
                        <label>
                            Description
                            <input
                                autoFocus
                                required
                                maxLength="80"
                                placeholder="e.g. Groceries"
                                value={form.description}
                                onChange={(e) => onChangeForm({ ...form, description: e.target.value })}
                            />
                        </label>
                        <div className="form-row">
                            <label>
                                Amount (ETB)
                                <input
                                    required
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    placeholder="0.00"
                                    value={form.amount}
                                    onChange={(e) => onChangeForm({ ...form, amount: e.target.value })}
                                />
                            </label>
                            <label>
                                Date
                                <input
                                    required
                                    type="date"
                                    value={form.date}
                                    onChange={(e) => onChangeForm({ ...form, date: e.target.value })}
                                />
                            </label>
                        </div>
                        <label>
                            Category
                            <select
                                value={form.category}
                                onChange={(e) => onChangeForm({ ...form, category: e.target.value })}
                            >
                                {CATEGORIES.map((category) => (
                                    <option key={category}>{category}</option>
                                ))}
                            </select>
                        </label>
                    </>
                ) : (
                    <>
                        <label>
                            Category
                            <select
                                value={budgetForm.category}
                                onChange={(e) => onChangeBudgetForm({ ...budgetForm, category: e.target.value })}
                            >
                                {CATEGORIES.map((category) => (
                                    <option key={category}>{category}</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Monthly limit (ETB)
                            <input
                                autoFocus
                                required
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                value={budgetForm.amount}
                                onChange={(e) => onChangeBudgetForm({ ...budgetForm, amount: e.target.value })}
                            />
                        </label>
                    </>
                )}
                <button className="primary-button submit-button" disabled={saving}>
                    {saving ? 'Saving…' : (
                        <>
                            <Check size={17} /> {isExpense ? 'Save expense' : 'Save budget'}
                        </>
                    )}
                </button>
            </form>
        </div>
    );
}