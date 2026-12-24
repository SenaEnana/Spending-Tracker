import { Plus } from 'lucide-react';
import { cash } from '../utils/format';

export function BudgetsPanel({ budgets, categoryTotals, onOpenBudgetModal }) {
    const entries = Object.entries(budgets).sort(([a], [b]) => a.localeCompare(b));
    return (
        <article className="panel budget-panel">
            <div className="panel-heading">
                <div>
                    <p className="eyebrow">A PLAN THAT FITS</p>
                    <h2>Monthly budgets</h2>
                </div>
                <button className="icon-button" aria-label="Set a budget" onClick={onOpenBudgetModal}>
                    <Plus size={18} />
                </button>
            </div>
            {entries.length ? (
                <div className="budget-list">
                    {entries.map(([category, limit]) => {
                        const spent = categoryTotals[category] || 0;
                        const percent = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
                        return (
                            <div className="budget-item" key={category}>
                                <div className="budget-label">
                                    <span>{category}</span>
                                    <small>{cash(spent)} <i>of</i> {cash(limit)}</small>
                                </div>
                                <div className="progress-track">
                                    <span className={percent >= 100 ? 'over' : ''} style={{ width: `${percent}%` }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="budget-empty">
                    <span>No budgets set yet</span>
                    <button className="text-button" onClick={onOpenBudgetModal}>
                        <Plus size={15} /> Set a monthly limit
                    </button>
                </div>
            )}
        </article>
    );
}