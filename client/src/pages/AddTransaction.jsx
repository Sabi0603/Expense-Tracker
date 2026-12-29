import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TransactionForm from '../components/TransactionForm.jsx';
import api, { getApiErrorMessage } from '../services/api.js';

function AddTransaction() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (formData) => {
    setError('');
    setSubmitting(true);
    try {
      await api.post('/transactions', formData);
      navigate('/transactions', {
        state: { successMessage: 'Transaction added successfully.' },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add transaction.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Record a new income or expense entry using predefined categories.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <TransactionForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/transactions')}
          submitLabel="Add Transaction"
          submitting={submitting}
        />
      </section>
    </div>
  );
}

export default AddTransaction;
