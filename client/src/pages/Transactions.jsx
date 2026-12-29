import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Plus, X, Loader2, RefreshCw } from 'lucide-react';
import TransactionList from '../components/TransactionList.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import api, { getApiErrorMessage } from '../services/api.js';

function Transactions() {
  const location = useLocation();
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.successMessage || '');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [editingTx, setEditingTx] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  // Clear router state after displaying a redirect success message
  useEffect(() => {
    if (location.state?.successMessage) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/transactions');
      setTransactions(res.data?.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load transactions.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesType = typeFilter === 'all' || tx.type === typeFilter;
      const matchesSearch =
        !query ||
        tx.title?.toLowerCase().includes(query) ||
        tx.category?.toLowerCase().includes(query) ||
        tx.description?.toLowerCase().includes(query);
      return matchesType && matchesSearch;
    });
  }, [transactions, search, typeFilter]);

  const handleOpenEdit = (tx) => {
    setEditError('');
    setEditingTx(tx);
  };

  const handleUpdate = async (formData) => {
    if (!editingTx) return;
    const id = editingTx._id || editingTx.id;
    setSaving(true);
    setEditError('');
    try {
      await api.put(`/transactions/${id}`, formData);
      setEditingTx(null);
      setSuccess('Transaction updated successfully.');
      await fetchTransactions();
    } catch (err) {
      setEditError(getApiErrorMessage(err, 'Failed to update transaction.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tx) => {
    const id = tx._id || tx.id;
    const confirmed = window.confirm(`Delete "${tx.title}"?`);
    if (!confirmed) return;

    setError('');
    setSuccess('');
    try {
      await api.delete(`/transactions/${id}`);
      setSuccess('Transaction deleted successfully.');
      await fetchTransactions();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete transaction.'));
    }
  };

  return (
    <div className="space-y-6">
      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess('')}
            aria-label="Dismiss message"
            className="cursor-pointer rounded-md p-0.5 hover:bg-emerald-100 dark:hover:bg-emerald-500/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 sm:flex-row sm:items-center">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchTransactions}
            className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 dark:border-rose-500/40 dark:bg-slate-900 dark:text-rose-300 sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Search, filter & add action */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:bg-slate-800"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by transaction type"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <Link
          to="/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Add Transaction
        </Link>
      </div>

      {/* Table / list card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="flex min-h-[16rem] items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
              <p className="text-sm font-medium">Loading transactions...</p>
            </div>
          </div>
        ) : (
          <TransactionList
            transactions={filteredTransactions}
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
            emptyTitle={
              transactions.length === 0
                ? 'No transactions yet'
                : 'No matching transactions'
            }
            emptyDescription={
              transactions.length === 0
                ? 'Add your first income or expense transaction to see it here.'
                : 'Try adjusting your search or type filter.'
            }
            emptyAction={
              transactions.length === 0 ? (
                <Link
                  to="/add"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-emerald-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Transaction
                </Link>
              ) : null
            }
          />
        )}
      </section>

      {/* Edit Modal */}
      {editingTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Edit transaction"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Edit Transaction
              </h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditingTx(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {editError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {editError}
              </div>
            )}
            <TransactionForm
              initialData={editingTx}
              onSubmit={handleUpdate}
              onCancel={() => setEditingTx(null)}
              submitLabel="Update Transaction"
              submitting={saving}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;
