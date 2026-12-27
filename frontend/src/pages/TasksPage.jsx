import { useCallback, useEffect, useState } from 'react';
import { NavLink, useOutletContext, useSearchParams } from 'react-router-dom';
import { Plus, RefreshCw } from 'lucide-react';
import * as taskService from '../services/taskService';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskCard from '../components/tasks/TaskCard';
import TaskTable from '../components/tasks/TaskTable';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';

const VIEW_TABS = [
  { to: '/tasks', label: 'All Tasks', view: 'all' },
  { to: '/tasks/today', label: "Today's Tasks", view: 'today' },
  { to: '/tasks/upcoming', label: 'Upcoming', view: 'upcoming' },
  { to: '/tasks/pending', label: 'Pending', view: 'pending' },
  { to: '/tasks/completed', label: 'Completed', view: 'completed' },
  { to: '/tasks/overdue', label: 'Overdue', view: 'overdue' },
  { to: '/tasks/high-priority', label: 'High Priority', view: 'high-priority' },
];

export default function TasksPage({ view = 'all' }) {
  const { toast } = useToast();
  const { refreshTick, triggerRefresh, openCreateModal, openEditModal } = useOutletContext();
  const [searchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || '';

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    category: initialCategory,
    dueDate: '',
    sortBy: 'newest',
  });

  const [viewMode, setViewMode] = useState('cards');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedTask, setSelectedTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 250);

  // Reset view-specific conflicting filters when switching view routes
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      status: '',
      dueDate: '',
      category: searchParams.get('category') || prev.category,
    }));
  }, [view, searchParams]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await taskService.getTasks({
        view,
        search: debouncedSearch,
        status: filters.status,
        priority: filters.priority,
        category: filters.category,
        dueDate: filters.dueDate,
        sortBy: filters.sortBy,
      });
      setTasks(data);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [
    view,
    debouncedSearch,
    filters.status,
    filters.priority,
    filters.category,
    filters.dueDate,
    filters.sortBy,
  ]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks, refreshTick]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      category: '',
      dueDate: '',
      sortBy: 'newest',
    });
  };

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await taskService.updateTaskStatus(task._id, nextStatus);
      toast.success(
        nextStatus === 'Completed'
          ? `"${task.title}" completed!`
          : `"${task.title}" reopened as pending.`
      );
      triggerRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (task, nextStatus) => {
    if (nextStatus === task.status) return;
    try {
      await taskService.updateTaskStatus(task._id, nextStatus);
      toast.success(`"${task.title}" updated to ${nextStatus}.`);
      triggerRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await taskService.deleteTask(taskToDelete._id);
      toast.success(`"${taskToDelete.title}" deleted.`);
      setTaskToDelete(null);
      triggerRefresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const hideStatusFilter = view === 'completed' || view === 'pending';
  const hideDueDateFilter = view === 'today' || view === 'upcoming' || view === 'overdue';

  return (
    <div className="space-y-5">
      {/* Quick Organization Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {VIEW_TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/tasks'}
              className={({ isActive }) =>
                `rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </div>

        <span className="text-xs font-medium text-slate-500">
          Showing <strong className="text-slate-900">{tasks.length}</strong>{' '}
          {tasks.length === 1 ? 'task' : 'tasks'}
        </span>
      </div>

      {/* Search, Filter & Sort Controls */}
      <TaskFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        hideStatusFilter={hideStatusFilter}
        hideDueDateFilter={hideDueDateFilter}
      />

      {/* Task Results */}
      {loading ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-rose-600">{error}</p>
          <Button variant="secondary" onClick={fetchTasks} className="mt-4">
            <RefreshCw className="h-4 w-4" /> Retry
          </Button>
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No matching tasks found"
          description="Try adjusting your search or filter criteria, or create a new task right now."
          actionLabel="Add New Task"
          onAction={() => openCreateModal(filters.category || 'Personal')}
        />
      ) : viewMode === 'table' ? (
        <TaskTable
          tasks={tasks}
          onToggleComplete={handleToggleComplete}
          onStatusChange={handleStatusChange}
          onEdit={openEditModal}
          onDelete={setTaskToDelete}
          onView={setSelectedTask}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onStatusChange={handleStatusChange}
              onEdit={openEditModal}
              onDelete={setTaskToDelete}
              onView={setSelectedTask}
            />
          ))}
        </div>
      )}

      {/* Floating Add Button on mobile for quick access */}
      <button
        type="button"
        onClick={() => openCreateModal(filters.category || 'Personal')}
        aria-label="Add new task"
        className="fixed right-5 bottom-5 z-20 flex h-13 w-13 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg transition-transform hover:scale-105 hover:bg-indigo-700 sm:hidden cursor-pointer"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Task Details Modal */}
      <TaskDetailModal
        task={selectedTask}
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        onEdit={openEditModal}
        onDelete={setTaskToDelete}
      />

      {/* Delete Confirmation Popup */}
      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Task"
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
      />
    </div>
  );
}
