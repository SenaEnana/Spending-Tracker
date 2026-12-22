// src/components/OverviewGrid.jsx
import { ArrowDownLeft, ArrowUpRight, CircleDollarSign } from 'lucide-react';
import { CATEGORIES, cash, monthLabel } from '../utils/format';

export function OverviewGrid({ month, total, count, avgDaily, categoryCount }) {
  return (
    <section className="overview-grid">
      <article className="total-card">
        <div className="card-label">
          <span className="card-icon light"><CircleDollarSign size={18} /></span>
          <span>TOTAL SPENT</span>
        </div>
        <strong>{cash(total)}</strong>
        <div className="total-foot">
          <span>{count} {count === 1 ? 'transaction' : 'transactions'}</span>
          <span className="card-period">{monthLabel(month)}</span>
        </div>
        <div className="decor decor-one" />
        <div className="decor decor-two" />
      </article>
      <article className="stat-card">
        <div className="card-label">
          <span className="card-icon warm"><ArrowDownLeft size={18} /></span>
          <span>DAILY AVERAGE</span>
        </div>
        <strong>{cash(avgDaily)}</strong>
        <p>Based on elapsed days this month</p>
      </article>
      <article className="stat-card">
        <div className="card-label">
          <span className="card-icon green"><ArrowUpRight size={18} /></span>
          <span>CATEGORIES USED</span>
        </div>
        <strong>{categoryCount}</strong>
        <p>of {CATEGORIES.length} spending categories</p>
      </article>
    </section>
  );
}