import React from 'react';

const COLOR_MAP = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/10',
  amber: 'bg-amber-50 text-amber-800 border-amber-200 ring-amber-600/10',
  red: 'bg-red-50 text-red-700 border-red-200 ring-red-600/10',
  sky: 'bg-sky-50 text-sky-700 border-sky-200 ring-sky-600/10',
  slate: 'bg-slate-100 text-slate-700 border-slate-200 ring-slate-500/10',
};

const DOT_MAP = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
  sky: 'bg-sky-500',
  slate: 'bg-slate-400',
};

export default function StatusBadge({ label, color = 'slate', showDot = true, className = '' }) {
  const badgeCls = COLOR_MAP[color] || COLOR_MAP.slate;
  const dotCls = DOT_MAP[color] || DOT_MAP.slate;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeCls} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />}
      {label}
    </span>
  );
}
