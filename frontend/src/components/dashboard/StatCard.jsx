import { Link } from 'react-router-dom';

export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'indigo', to }) {
  const tones = {
    indigo: {
      icon: 'bg-indigo-50 text-indigo-600 ring-indigo-600/10',
      border: 'hover:border-indigo-200',
    },
    emerald: {
      icon: 'bg-emerald-50 text-emerald-600 ring-emerald-600/10',
      border: 'hover:border-emerald-200',
    },
    amber: {
      icon: 'bg-amber-50 text-amber-600 ring-amber-600/10',
      border: 'hover:border-amber-200',
    },
    sky: {
      icon: 'bg-sky-50 text-sky-600 ring-sky-600/10',
      border: 'hover:border-sky-200',
    },
    rose: {
      icon: 'bg-rose-50 text-rose-600 ring-rose-600/10',
      border: 'hover:border-rose-200',
    },
    violet: {
      icon: 'bg-violet-50 text-violet-600 ring-violet-600/10',
      border: 'hover:border-violet-200',
    },
  };

  const current = tones[tone] || tones.indigo;

  const card = (
    <div
      className={`group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${current.border}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            {title}
          </p>
          <p className="tabular-nums mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value}
          </p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-150 group-hover:scale-105 ${current.icon}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block focus:outline-none">
        {card}
      </Link>
    );
  }

  return card;
}
