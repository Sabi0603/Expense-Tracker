function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

const variantStyles = {
  balance: {
    iconWrap: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
    value: 'text-slate-900 dark:text-white',
  },
  income: {
    iconWrap: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    value: 'text-emerald-600 dark:text-emerald-400',
  },
  expense: {
    iconWrap: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
    value: 'text-rose-600 dark:text-rose-400',
  },
};

function SummaryCard({ title, amount = 0, subtitle, icon: Icon, variant = 'balance' }) {
  const styles = variantStyles[variant] || variantStyles.balance;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className={`text-2xl font-bold tracking-tight sm:text-3xl ${styles.value}`}>
            {formatCurrency(amount)}
          </p>
        </div>
        {Icon && (
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconWrap}`}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      {subtitle && (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
      )}
    </div>
  );
}

export default SummaryCard;
