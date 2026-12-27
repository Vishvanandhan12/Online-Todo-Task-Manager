import { CheckCircle2, Circle, Pencil, Trash2, AlertCircle } from 'lucide-react';
import Badge from '../common/Badge';
import { CATEGORY_COLORS, PRIORITY_STYLES, TASK_STATUSES } from '../../utils/constants';
import { formatDate, isTaskOverdue } from '../../utils/dateUtils';

export default function TaskTable({
  tasks,
  onToggleComplete,
  onStatusChange,
  onEdit,
  onDelete,
  onView,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3.5">Task</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Priority</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Due Date</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const completed = task.status === 'Completed';
              const overdue = isTaskOverdue(task);
              return (
                <tr key={task._id} className="transition-colors hover:bg-slate-50/70">
                  <td className="max-w-xs px-4 py-3.5">
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(task)}
                        aria-label={completed ? 'Mark pending' : 'Mark completed'}
                        className="mt-0.5 shrink-0 text-slate-400 hover:text-indigo-600 cursor-pointer"
                      >
                        {completed ? (
                          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
                        ) : (
                          <Circle className="h-4.5 w-4.5" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onView(task)}
                          className={`block truncate text-left font-medium hover:text-indigo-600 cursor-pointer ${
                            completed ? 'text-slate-400 line-through' : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </button>
                        {task.description && (
                          <p className="truncate text-xs text-slate-400">{task.description}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <Badge className={CATEGORY_COLORS[task.category]?.badge}>{task.category}</Badge>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <select
                      value={task.status}
                      onChange={(e) => onStatusChange(task, e.target.value)}
                      aria-label={`Status for ${task.title}`}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none cursor-pointer"
                    >
                      {TASK_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap text-xs">
                    {task.dueDate ? (
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          overdue ? 'text-rose-600' : 'text-slate-600'
                        }`}
                      >
                        {overdue && <AlertCircle className="h-3.5 w-3.5" />}
                        {overdue ? `Overdue (${formatDate(task.dueDate)})` : formatDate(task.dueDate)}
                      </span>
                    ) : (
                      <span className="text-slate-400">No due date</span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        aria-label={`Edit ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        aria-label={`Delete ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
