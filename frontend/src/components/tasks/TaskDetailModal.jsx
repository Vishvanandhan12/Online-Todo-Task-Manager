import Modal from '../common/Modal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { CATEGORY_COLORS, PRIORITY_STYLES, STATUS_STYLES } from '../../utils/constants';
import { formatDate, formatDateTime, isTaskOverdue } from '../../utils/dateUtils';

export default function TaskDetailModal({ task, isOpen, onClose, onEdit, onDelete }) {
  if (!task) return null;
  const overdue = isTaskOverdue(task);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Task Details" maxWidth="max-w-lg">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{task.title}</h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Badge className={CATEGORY_COLORS[task.category]?.badge}>{task.category}</Badge>
            <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority} Priority</Badge>
            <Badge className={STATUS_STYLES[task.status]}>{task.status}</Badge>
            {overdue && (
              <Badge className="bg-rose-50 text-rose-700 ring-rose-600/20">Overdue</Badge>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Description
          </p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {task.description || 'No description provided for this task.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 text-xs text-slate-600 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-white p-3">
            <p className="font-medium text-slate-400">Due Date</p>
            <p className={`mt-1 font-semibold ${overdue ? 'text-rose-600' : 'text-slate-900'}`}>
              {formatDate(task.dueDate)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-white p-3">
            <p className="font-medium text-slate-400">Created</p>
            <p className="mt-1 font-semibold text-slate-900">{formatDateTime(task.createdAt)}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-white p-3">
            <p className="font-medium text-slate-400">Last Updated</p>
            <p className="mt-1 font-semibold text-slate-900">{formatDateTime(task.updatedAt)}</p>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button
            variant="danger"
            onClick={() => {
              onClose();
              onDelete(task);
            }}
          >
            Delete
          </Button>
          <Button
            onClick={() => {
              onClose();
              onEdit(task);
            }}
          >
            Edit Task
          </Button>
        </div>
      </div>
    </Modal>
  );
}
