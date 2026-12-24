const VALUE_TONE = {
  default: 'text-slate-900 dark:text-slate-100',
  indigo: 'text-indigo-600 dark:text-indigo-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  rose: 'text-rose-600 dark:text-rose-400',
};

export default function StatCard({
  label,
  value,
  helper,
  tone = 'default',
  icon,
  onClick,
}) {
  const interactive = Boolean(onClick);

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      className={`rounded-xl border border-slate-200 bg-white p-5 transition-colors dark:border-slate-800 dark:bg-slate-900 ${
        interactive ? 'cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-700' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-sm font-medium text-slate-500 dark:text-slate-400">
          {label}
        </span>
        {icon && <span className="shrink-0 text-slate-400 dark:text-slate-500">{icon}</span>}
      </div>
      <div
        className={`mt-2.5 font-display text-3xl font-semibold tracking-tight tabular-nums ${VALUE_TONE[tone]}`}
      >
        {value}
      </div>
      {helper && (
        <p className="mt-1.5 truncate text-xs text-slate-500 dark:text-slate-400">{helper}</p>
      )}
    </div>
  );
}
