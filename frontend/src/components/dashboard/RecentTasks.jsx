import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, Clock } from 'lucide-react';
import Badge from '../common/Badge';
import { PRIORITY_STYLES, STATUS_STYLES } from '../../utils/constants';
import { formatDate, isTaskOverdue } from '../../utils/dateUtils';

export default function RecentTasks({ tasks = [], onToggleComplete, onEditTask }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Recent Tasks</h3>
          <p className="text-xs text-slate-500">Latest tasks created in your workspace</p>
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Manage all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-8 text-center">
          <p className="text-sm font-medium text-slate-700">No tasks created yet</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Click &ldquo;Add New Task&rdquo; to create your first to-do item.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {tasks.map((task) => {
            const completed = task.status === 'Completed';
            const overdue = isTaskOverdue(task);
            return (
              <li
                key={task._id}
                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(task)}
                    aria-label={completed ? 'Mark task pending' : 'Mark task completed'}
                    className="mt-0.5 text-slate-400 transition-colors hover:text-indigo-600 cursor-pointer"
                  >
                    {completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div
                    className="min-w-0 flex-1 cursor-pointer"
                    onClick={() => onEditTask && onEditTask(task)}
                  >
                    <p
                      className={`truncate text-sm font-medium ${
                        completed ? 'text-slate-400 line-through' : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{task.category}</span>
                      {task.dueDate && (
                        <span
                          className={`inline-flex items-center gap-1 ${
                            overdue ? 'font-medium text-rose-600' : ''
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          {overdue ? 'Overdue · ' : ''}
                          {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
                  <Badge className={`hidden sm:inline-flex ${STATUS_STYLES[task.status]}`}>
                    {task.status}
                  </Badge>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
