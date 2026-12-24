import { useState } from 'react';
import { getInitials } from '../utils/dateUtils';

const SIZE_CLASSES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-lg',
};

const PALETTES = [
  'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200',
  'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
  'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
  'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200',
];

function pickPalette(name) {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return PALETTES[sum % PALETTES.length];
}

export default function Avatar({ name, src, size = 'md', className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={name}
        className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold select-none ring-2 ring-white dark:ring-slate-900 ${SIZE_CLASSES[size]} ${pickPalette(name)} ${className}`}
      >
        {getInitials(name || '?')}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-full object-cover object-top ring-2 ring-white dark:ring-slate-900 ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
