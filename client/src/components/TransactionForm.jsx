import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Loader2 } from 'lucide-react';

export const TRANSACTION_CATEGORIES = {
  income: ['Salary', 'Freelance', 'Business', 'Investments', 'Gift', 'Other'],
  expense: [
    'Food',
    'Housing',
    'Transport',
    'Utilities',
    'Entertainment',
    'Healthcare',
    'Shopping',
    'Education',
    'Other',
  ],
};

const getTodayString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

function buildInitialState(initialData) {
  const type = initialData?.type === 'income' ? 'income' : 'expense';
  const defaultCategory = TRANSACTION_CATEGORIES[type][0];
  return {
    title: initialData?.title || '',
    amount: initialData?.amount !== undefined ? String(initialData.amount) : '',
    type,
    category:
      initialData?.category && TRANSACTION_CATEGORIES[type].includes(initialData.category)
        ? initialData.category
        : defaultCategory,
    date: initialData?.date
      ? new Date(initialData.date).toISOString().split('T')[0]
      : getTodayString(),
    description: initialData?.description || '',
  };
}

function TransactionForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Transaction',
  submitting = false,
}) {
  const [form, setForm] = useState(() => buildInitialState(initialData));
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(buildInitialState(initialData));
    setError('');
  }, [initialData]);

  const categories = TRANSACTION_CATEGORIES[form.type];

  const handleTypeChange = (nextType) => {
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: TRANSACTION_CATEGORIES[nextType].includes(prev.category)
        ? prev.category
        : TRANSACTION_CATEGORIES[nextType][0],
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Please enter a title.');
      return;
    }
    const parsedAmount = Number(form.amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Amount must be greater than 0.');
      return;
    }
    if (!form.category) {
      setError('Please select a category.');
      return;
    }
    if (!form.date) {
      setError('Please select a date.');
      return;
    }

    setError('');
    onSubmit?.({
      ...form,
      title: form.title.trim(),
      amount: parsedAmount,
      description: form.description.trim(),
    });
  };

  const inputClasses =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500';
  const labelClasses =
    'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300';

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Type toggle */}
      <div>
        <span className={labelClasses}>Type</span>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleTypeChange('income')}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
              form.type === 'income'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <ArrowDownLeft className="h-4 w-4" />
            Income
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleTypeChange('expense')}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
              form.type === 'expense'
                ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <ArrowUpRight className="h-4 w-4" />
            Expense
          </button>
        </div>
      </div>

      {/* Title & Amount */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="tx-title" className={labelClasses}>
            Title
          </label>
          <input
            id="tx-title"
            name="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Monthly Salary, Groceries"
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="tx-amount" className={labelClasses}>
            Amount
          </label>
          <input
            id="tx-amount"
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            value={form.amount}
            onChange={handleChange}
            placeholder="0.00"
            className={inputClasses}
          />
        </div>
      </div>

      {/* Category & Date */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="tx-category" className={labelClasses}>
            Category
          </label>
          <select
            id="tx-category"
            name="category"
            value={form.category}
            onChange={handleChange}
            className={inputClasses}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tx-date" className={labelClasses}>
            Date
          </label>
          <input
            id="tx-date"
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange}
            className={inputClasses}
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="tx-description" className={labelClasses}>
          Description <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="tx-description"
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          placeholder="Add a short note about this transaction..."
          className={`${inputClasses} resize-none`}
        />
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default TransactionForm;
