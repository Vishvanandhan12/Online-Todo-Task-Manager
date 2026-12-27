import { Link } from 'react-router-dom';
import { AlertTriangle, BellRing, ArrowRight } from 'lucide-react';

export default function ReminderBanner({ overdueCount = 0, dueSoonCount = 0 }) {
  if (overdueCount === 0 && dueSoonCount === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {overdueCount > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-rose-900">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">
                {overdueCount} {overdueCount === 1 ? 'task is' : 'tasks are'} overdue
              </p>
              <p className="text-xs text-rose-700">
                Review overdue items to update deadlines or mark them complete.
              </p>
            </div>
          </div>
          <Link
            to="/tasks/overdue"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Review <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {dueSoonCount > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-amber-900">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">
                {dueSoonCount} {dueSoonCount === 1 ? 'task due' : 'tasks due'} within 48 hours
              </p>
              <p className="text-xs text-amber-700">
                Stay ahead by prioritizing your approaching deadlines.
              </p>
            </div>
          </div>
          <Link
            to="/tasks/upcoming"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
          >
            View <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
