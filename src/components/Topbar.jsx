import { Plus, Wallet } from 'lucide-react';

export function Topbar({ onOpenExpenseModal }) {
  return (
    <header className="topbar">
      <a className="brand" href="#top">
        <span className="brand-icon"><Wallet size={20} /></span>
        <span>
          pocket<span className="brand-accent">wise</span>
          <small>YOUR MONEY, IN FOCUS</small>
        </span>
      </a>
      <div className="topbar-right">
        <span className="local-badge"><i /> Personal tracker</span>
        <button className="primary-button" onClick={onOpenExpenseModal}>
          <Plus size={17} /> Add expense
        </button>
      </div>
    </header>
  );
}