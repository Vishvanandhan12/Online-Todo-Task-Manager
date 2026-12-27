import { Link } from 'react-router-dom';
import { CalendarClock, ArrowRight, Clock } from 'lucide-react';
import Badge from '../common/Badge';
import { PRIORITY_STYLES } from '../../utils/constants';
import { getDeadlineLabel } from '../../utils/dateUtils';

export default function UpcomingDeadlines({ deadlines = [], onEditTask }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <CalendarClock className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">Upcoming Deadlines</h3>
            <p className="text-xs text-slate-500">Tasks approaching their due dates</p>
          </div>
        </div>
        <Link
          to="/tasks/upcoming"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          View all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {deadlines.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-8 text-center">
          <Clock className="mx-auto mb-2 h-6 w-6 text-slate-400" />
          <p className="text-sm font-medium text-slate-700">No upcoming deadlines</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Tasks with future due dates will appear here automatically.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {deadlines.map((task) => {
            const deadline = getDeadlineLabel(task);
            return (
              <li
                key={task._id}
                onClick={() => onEditTask && onEditTask(task)}
                className="flex cursor-pointer items-center justify-between gap-3 py-3 transition-colors first:pt-1 last:pb-1 hover:bg-slate-50/80 rounded-lg px-2 -mx-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{task.title}</p>
                  <p
                    className={`mt-0.5 text-xs ${
                      deadline?.tone === 'soon' ? 'font-medium text-amber-600' : 'text-slate-500'
                    }`}
                  >
                    {deadline?.text} · {task.category}
                  </p>
                </div>
                <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
