import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import {
  TASK_CATEGORIES,
  TASK_LIMITS,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../../utils/constants';
import { toInputDateValue } from '../../utils/dateUtils';
import { validateTaskForm } from '../../utils/validators';
import * as taskService from '../../services/taskService';
import { useToast } from '../../hooks/useToast';

export default function TaskFormModal({
  isOpen,
  onClose,
  task = null,
  defaultCategory = 'Personal',
  onSaved,
}) {
  const { toast } = useToast();
  const isEditing = Boolean(task?._id);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: defaultCategory,
    priority: 'Medium',
    status: 'Pending',
    dueDate: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        category: task.category || 'Personal',
        priority: task.priority || 'Medium',
        status: task.status || 'Pending',
        dueDate: toInputDateValue(task.dueDate),
      });
    } else {
      setForm({
        title: '',
        description: '',
        category: defaultCategory || 'Personal',
        priority: 'Medium',
        status: 'Pending',
        dueDate: '',
      });
    }
    setErrors({});
    setServerError('');
  }, [isOpen, task, defaultCategory]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateTaskForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        priority: form.priority,
        status: form.status,
        dueDate: form.dueDate || null,
      };

      if (isEditing) {
        await taskService.updateTask(task._id, payload);
        toast.success('Task updated successfully.');
      } else {
        await taskService.createTask(payload);
        toast.success('New task created successfully.');
      }
      onSaved();
    } catch (err) {
      if (err.fieldErrors) {
        setErrors(err.fieldErrors);
      }
      setServerError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'Create New Task'}
      subtitle={
        isEditing
          ? 'Update task details, deadline, priority, or status.'
          : 'Add a new task to organize and track your work.'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {serverError}
          </div>
        )}

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="task-title" className="text-sm font-medium text-slate-700">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <span className="text-xs text-slate-400">
              {form.title.length}/{TASK_LIMITS.TITLE_MAX}
            </span>
          </div>
          <input
            id="task-title"
            name="title"
            type="text"
            maxLength={TASK_LIMITS.TITLE_MAX}
            value={form.title}
            onChange={handleChange}
            placeholder="e.g., Prepare quarterly project roadmap"
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
              errors.title
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          />
          {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="task-description" className="text-sm font-medium text-slate-700">
              Description
            </label>
            <span className="text-xs text-slate-400">
              {form.description.length}/{TASK_LIMITS.DESCRIPTION_MAX}
            </span>
          </div>
          <textarea
            id="task-description"
            name="description"
            rows={3}
            maxLength={TASK_LIMITS.DESCRIPTION_MAX}
            value={form.description}
            onChange={handleChange}
            placeholder="Add context, subtasks, or links..."
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
              errors.description
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          />
          {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="task-category" className="mb-1.5 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              id="task-category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="task-priority" className="mb-1.5 block text-sm font-medium text-slate-700">
              Priority
            </label>
            <select
              id="task-priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="task-status" className="mb-1.5 block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              id="task-status"
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="task-dueDate" className="mb-1.5 block text-sm font-medium text-slate-700">
              Due Date
            </label>
            <input
              id="task-dueDate"
              name="dueDate"
              type="date"
              value={form.dueDate}
              onChange={handleChange}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.dueDate
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
              }`}
            />
            {errors.dueDate && <p className="mt-1 text-xs text-rose-600">{errors.dueDate}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
