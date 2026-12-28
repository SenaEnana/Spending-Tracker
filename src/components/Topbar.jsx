import { Download, LogOut, Plus, Wallet } from 'lucide-react';

export function Topbar({ onOpenExpenseModal, onBackup, onSignOut }) {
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
        <button className="utility-button" onClick={onBackup} title="Download a backup of your data">
          <Download size={16} /> Backup
        </button>
        <button className="utility-button" onClick={onSignOut} title="Sign out">
          <LogOut size={16} /> Sign out
        </button>
        <button className="primary-button" onClick={onOpenExpenseModal}>
          <Plus size={17} /> Add expense
        </button>
      </div>
    </header>
  );
}
