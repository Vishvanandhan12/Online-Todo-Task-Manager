import { CheckCircle2, Circle, Calendar, Pencil, Trash2, AlertCircle, Clock } from 'lucide-react';
import Badge from '../common/Badge';
import {
  CATEGORY_COLORS,
  PRIORITY_STYLES,
  STATUS_STYLES,
  TASK_STATUSES,
} from '../../utils/constants';
import { formatDate, getDeadlineLabel, isTaskDueSoon, isTaskOverdue } from '../../utils/dateUtils';

const PRIORITY_ACCENT = {
  High: 'border-l-rose-500',
  Medium: 'border-l-amber-400',
  Low: 'border-l-emerald-500',
};

export default function TaskCard({
  task,
  onToggleComplete,
  onStatusChange,
  onEdit,
  onDelete,
  onView,
}) {
  const completed = task.status === 'Completed';
  const overdue = isTaskOverdue(task);
  const dueSoon = isTaskDueSoon(task);
  const deadline = getDeadlineLabel(task);

  return (
    <div
      className={`group flex flex-col justify-between rounded-2xl border border-l-4 bg-white p-5 shadow-2xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
        PRIORITY_ACCENT[task.priority] || 'border-l-slate-300'
      } ${
        overdue
          ? 'border-t-rose-200 border-r-rose-200 border-b-rose-200 ring-1 ring-rose-100'
          : dueSoon
          ? 'border-t-amber-200 border-r-amber-200 border-b-amber-200'
          : 'border-t-slate-200/90 border-r-slate-200/90 border-b-slate-200/90'
      }`}
    >
      <div>
        {/* Top Row: Completion Toggle + Title + Quick Actions */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <button
              type="button"
              onClick={() => onToggleComplete(task)}
              aria-label={completed ? 'Mark task as pending' : 'Mark task as completed'}
              className="mt-0.5 shrink-0 text-slate-400 transition-colors hover:text-indigo-600 cursor-pointer"
            >
              {completed ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <Circle className="h-5 w-5" />
              )}
            </button>
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onView(task)}
                className={`text-left text-sm font-semibold leading-snug transition-colors hover:text-indigo-600 cursor-pointer ${
                  completed ? 'text-slate-400 line-through' : 'text-slate-900'
                }`}
              >
                {task.title}
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Edit ${task.title}`}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Delete ${task.title}`}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {task.description}
          </p>
        )}

        {/* Badges */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          <Badge className={CATEGORY_COLORS[task.category]?.badge}>{task.category}</Badge>
          <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
          <Badge className={STATUS_STYLES[task.status]}>{task.status}</Badge>
        </div>
      </div>

      {/* Footer: Deadline & Inline Status Switcher */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="min-w-0">
          {task.dueDate ? (
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium ${
                overdue
                  ? 'text-rose-600'
                  : dueSoon
                  ? 'text-amber-600'
                  : 'text-slate-500'
              }`}
            >
              {overdue ? (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              ) : dueSoon ? (
                <Clock className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Calendar className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">{deadline?.text || formatDate(task.dueDate)}</span>
            </span>
          ) : (
            <span className="text-xs text-slate-400">No due date</span>
          )}
        </div>

        <select
          value={task.status}
          onChange={(e) => onStatusChange(task, e.target.value)}
          aria-label={`Change status for ${task.title}`}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-indigo-500 focus:outline-none cursor-pointer"
        >
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
