export const TASK_CATEGORIES = ['Personal', 'Work', 'Education', 'Projects', 'Other'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];

export const TASK_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 60,
  BIO_MAX: 250,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 100,
  TITLE_MAX: 120,
  DESCRIPTION_MAX: 1000,
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'dueDate', label: 'Due Date (Earliest)' },
  { value: 'priority', label: 'Priority (High → Low)' },
];

export const DUE_DATE_FILTERS = [
  { value: '', label: 'All Deadlines' },
  { value: 'today', label: 'Due Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'no-date', label: 'No Due Date' },
];

export const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  Medium: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Low: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};

export const STATUS_STYLES = {
  Pending: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  'In Progress': 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};

export const CATEGORY_COLORS = {
  Personal: { badge: 'bg-sky-50 text-sky-700 ring-sky-600/20', bar: '#0284c7' },
  Work: { badge: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20', bar: '#4f46e5' },
  Education: { badge: 'bg-violet-50 text-violet-700 ring-violet-600/20', bar: '#7c3aed' },
  Projects: { badge: 'bg-amber-50 text-amber-700 ring-amber-600/20', bar: '#d97706' },
  Other: { badge: 'bg-slate-100 text-slate-700 ring-slate-500/20', bar: '#64748b' },
};
