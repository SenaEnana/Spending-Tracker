import { ChevronLeft, ChevronRight, Plus, Trash2, Wallet } from 'lucide-react';
import { cash } from '../utils/format';

export function TransactionsPanel({
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
    onPageChange,
    loading,
    onAdd,
    onDelete,
}) {
    const startRow = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
    const endRow = Math.min(totalCount, page * pageSize);

    return (
        <article className="panel transactions-panel">
            <div className="panel-heading">
                <div>
                    <p className="eyebrow">THE DETAILS</p>
                    <h2>Recent transactions</h2>
                </div>
                <button className="text-button" onClick={onAdd}><Plus size={16} /> Add new</button>
            </div>
            {loading ? (
                <div className="empty-state"><span className="spinner" /> Loading transactions…</div>
            ) : totalCount === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon"><Wallet size={22} /></span>
                    <b>Nothing recorded yet</b>
                    <span>Add an expense to start seeing where your money goes.</span>
                    <button className="secondary-button" onClick={onAdd}>
                        <Plus size={16} /> Add your first expense
                    </button>
                </div>
            ) : (
                <>
                    <div className="transaction-list">
                        {items.map((item) => (
                            <div className="transaction" key={item.id}>
                                <div className={`category-icon category-${item.category.toLowerCase().replace(/[^a-z]/g, '')}`}>
                                    {item.category.slice(0, 1)}
                                </div>
                                <div className="transaction-info">
                                    <b>{item.description}</b>
                                    <span>
                                        {item.category} <i>·</i>{' '}
                                        {new Date(`${item.date}T12:00:00`).toLocaleDateString('en', {
                                            month: 'short',
                                            day: 'numeric',
                                        })}
                                    </span>
                                </div>
                                <strong>{cash(item.amount)}</strong>
                                <button
                                    className="delete-button"
                                    aria-label={`Delete ${item.description}`}
                                    onClick={() => onDelete(item.id)}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="pagination-bar">
                            <span>Showing {startRow}–{endRow} of {totalCount}</span>
                            <div className="pagination-controls">
                                <button
                                    type="button"
                                    className="icon-button"
                                    aria-label="Previous page"
                                    disabled={page <= 1}
                                    onClick={() => onPageChange(page - 1)}
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <span className="pagination-page">Page {page} of {totalPages}</span>
                                <button
                                    type="button"
                                    className="icon-button"
                                    aria-label="Next page"
                                    disabled={page >= totalPages}
                                    onClick={() => onPageChange(page + 1)}
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </article>
    );
}