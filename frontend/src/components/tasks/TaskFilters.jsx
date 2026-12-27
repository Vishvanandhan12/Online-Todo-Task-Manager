import { Search, RotateCcw, LayoutGrid, List } from 'lucide-react';
import {
  DUE_DATE_FILTERS,
  SORT_OPTIONS,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../../utils/constants';

export default function TaskFilters({
  filters,
  onChange,
  onReset,
  viewMode,
  onViewModeChange,
  hideStatusFilter = false,
  hideDueDateFilter = false,
  hideCategoryFilter = false,
}) {
  const hasActiveFilters =
    filters.search ||
    (!hideStatusFilter && filters.status) ||
    filters.priority ||
    (!hideCategoryFilter && filters.category) ||
    (!hideDueDateFilter && filters.dueDate) ||
    filters.sortBy !== 'newest';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search by title */}
        <div className="relative lg:col-span-4">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            placeholder="Search tasks by title..."
            aria-label="Search tasks by title"
            className="w-full rounded-xl border border-slate-300 py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Status Filter */}
        {!hideStatusFilter && (
          <div className="lg:col-span-2">
            <select
              value={filters.status}
              onChange={(e) => onChange('status', e.target.value)}
              aria-label="Filter by status"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">All Statuses</option>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Priority Filter */}
        <div className="lg:col-span-2">
          <select
            value={filters.priority}
            onChange={(e) => onChange('priority', e.target.value)}
            aria-label="Filter by priority"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">All Priorities</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p} Priority
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        {!hideCategoryFilter && (
          <div className="lg:col-span-2">
            <select
              value={filters.category}
              onChange={(e) => onChange('category', e.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">All Categories</option>
              {TASK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Due Date Filter */}
        {!hideDueDateFilter && (
          <div className="lg:col-span-2">
            <select
              value={filters.dueDate}
              onChange={(e) => onChange('dueDate', e.target.value)}
              aria-label="Filter by due date"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {DUE_DATE_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Bottom toolbar: Sort + Reset + Layout Switch */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="sort-select" className="text-xs font-medium text-slate-500">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={filters.sortBy}
            onChange={(e) => onChange('sortBy', e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        <div className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 sm:inline-flex">
          <button
            type="button"
            onClick={() => onViewModeChange('cards')}
            aria-label="Card view"
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'cards'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <LayoutGrid className="h-3.5 w-3.5" /> Cards
            </span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('table')}
            aria-label="Table view"
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'table'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <List className="h-3.5 w-3.5" /> Table
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
