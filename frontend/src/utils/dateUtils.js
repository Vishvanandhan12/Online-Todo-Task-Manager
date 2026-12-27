export function formatDate(dateString) {
  if (!dateString) return 'No due date';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function toInputDateValue(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function isTaskOverdue(task) {
  if (!task?.dueDate || task.status === 'Completed') return false;
  return new Date(task.dueDate).getTime() < Date.now();
}

export function isTaskDueSoon(task, hours = 48) {
  if (!task?.dueDate || task.status === 'Completed') return false;
  const dueMs = new Date(task.dueDate).getTime();
  const nowMs = Date.now();
  return dueMs >= nowMs && dueMs <= nowMs + hours * 60 * 60 * 1000;
}

export function getDeadlineLabel(task) {
  if (!task?.dueDate) return null;
  if (task.status === 'Completed') {
    return { text: `Completed · Due ${formatDate(task.dueDate)}`, tone: 'neutral' };
  }
  const now = new Date();
  const due = new Date(task.dueDate);
  const diffMs = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    const overdueDays = Math.max(1, Math.floor(Math.abs(diffMs) / (1000 * 60 * 60 * 24)));
    return {
      text: overdueDays === 1 ? 'Overdue by 1 day' : `Overdue by ${overdueDays} days`,
      tone: 'overdue',
    };
  }
  if (diffDays <= 1) {
    return { text: 'Due soon (within 24h)', tone: 'soon' };
  }
  if (diffDays === 2) {
    return { text: 'Due in 2 days', tone: 'soon' };
  }
  return { text: `Due ${formatDate(task.dueDate)}`, tone: 'normal' };
}
