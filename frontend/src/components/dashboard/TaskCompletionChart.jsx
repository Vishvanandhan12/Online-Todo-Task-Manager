import { CATEGORY_COLORS } from '../../utils/constants';

export default function TaskCompletionChart({ summary, byCategory = [], byPriority = [] }) {
  const total = summary?.totalTasks || 0;
  const completed = summary?.completedTasks || 0;
  const inProgress = summary?.inProgressTasks || 0;
  const pending = summary?.pendingTasks || 0;
  const percentage = summary?.completionPercentage || 0;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const maxCategoryTotal = Math.max(1, ...byCategory.map((c) => c.total));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Completion Progress Donut + Status Distribution */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Task Completion Progress</h3>
            <p className="text-xs text-slate-500">Overall status breakdown across your workspace</p>
          </div>
          <span className="tabular-nums rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-600/15">
            {total} Total
          </span>
        </div>

        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
            <svg className="h-36 w-36 -rotate-90" viewBox="0 0 140 140">
              <defs>
                <linearGradient id="tf_ring_grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#4338ca" />
                </linearGradient>
              </defs>
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="12"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="url(#tf_ring_grad)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="tabular-nums text-2xl font-bold text-slate-900">{percentage}%</span>
              <span className="text-[11px] font-medium text-slate-500">Completed</span>
            </div>
          </div>

          <div className="w-full flex-1 space-y-3.5">
            {[
              { label: 'Completed', count: completed, color: 'bg-emerald-500', dot: 'bg-emerald-500' },
              { label: 'In Progress', count: inProgress, color: 'bg-indigo-500', dot: 'bg-indigo-500' },
              { label: 'Pending', count: pending, color: 'bg-amber-500', dot: 'bg-amber-500' },
            ].map((item) => {
              const pct = total === 0 ? 0 : Math.round((item.count / total) * 100);
              return (
                <div key={item.label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                      {item.label}
                    </span>
                    <span className="tabular-nums font-semibold text-slate-900">
                      {item.count} <span className="font-normal text-slate-400">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category & Priority Breakdown Bar Chart */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Tasks by Category</h3>
            <p className="text-xs text-slate-500">Distribution & completion across categories</p>
          </div>
        </div>

        <div className="mt-5 space-y-3.5">
          {byCategory.map((item) => {
            const widthPct = item.total === 0 ? 0 : Math.round((item.total / maxCategoryTotal) * 100);
            const barColor = CATEGORY_COLORS[item.category]?.bar || '#4f46e5';
            return (
              <div key={item.category}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{item.category}</span>
                  <span className="tabular-nums text-slate-500">
                    <strong className="text-slate-900">{item.completed}</strong> / {item.total} done
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${widthPct}%`, backgroundColor: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Priority Mini Summary */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-slate-100 pt-4">
          {byPriority.map((p) => {
            const colorMap = {
              High: 'text-rose-700 bg-rose-50/90 ring-rose-600/15',
              Medium: 'text-amber-700 bg-amber-50/90 ring-amber-600/15',
              Low: 'text-emerald-700 bg-emerald-50/90 ring-emerald-600/15',
            };
            return (
              <div
                key={p.priority}
                className={`rounded-xl px-3 py-2.5 text-center ring-1 ring-inset ${
                  colorMap[p.priority] || 'bg-slate-50'
                }`}
              >
                <p className="text-[11px] font-medium opacity-85">{p.priority} Priority</p>
                <p className="tabular-nums mt-0.5 text-base font-bold">{p.total}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
