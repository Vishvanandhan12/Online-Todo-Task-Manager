import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FolderKanban, Plus, Briefcase, User, GraduationCap, Rocket, Layers } from 'lucide-react';
import * as taskService from '../services/taskService';
import { useToast } from '../hooks/useToast';
import { CATEGORY_COLORS, TASK_CATEGORIES } from '../utils/constants';
import TaskCard from '../components/tasks/TaskCard';
import TaskDetailModal from '../components/tasks/TaskDetailModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';

const CATEGORY_ICONS = {
  Personal: User,
  Work: Briefcase,
  Education: GraduationCap,
  Projects: Rocket,
  Other: Layers,
};

export default function CategoriesPage() {
  const { toast } = useToast();
  const { refreshTick, triggerRefresh, openCreateModal, openEditModal } = useOutletContext();

  const [selectedCategory, setSelectedCategory] = useState('Personal');
  const [categoryStats, setCategoryStats] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(true);

  const [detailTask, setDetailTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const stats = await taskService.getDashboardStats();
      setCategoryStats(stats.byCategory || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load category statistics.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadCategoryTasks = useCallback(async () => {
    setTasksLoading(true);
    try {
      const data = await taskService.getTasks({ category: selectedCategory, sortBy: 'newest' });
      setTasks(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load category tasks.');
    } finally {
      setTasksLoading(false);
    }
  }, [selectedCategory, toast]);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshTick]);

  useEffect(() => {
    loadCategoryTasks();
  }, [loadCategoryTasks, refreshTick]);

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await taskService.updateTaskStatus(task._id, nextStatus);
      toast.success(`"${task.title}" marked as ${nextStatus}.`);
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

  if (loading) {
    return <LoadingSpinner label="Loading categories..." />;
  }

  return (
    <div className="space-y-6">
      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {TASK_CATEGORIES.map((category) => {
          const stat = categoryStats.find((c) => c.category === category) || {
            total: 0,
            completed: 0,
          };
          const pct = stat.total === 0 ? 0 : Math.round((stat.completed / stat.total) * 100);
          const Icon = CATEGORY_ICONS[category] || FolderKanban;
          const active = selectedCategory === category;
          const barColor = CATEGORY_COLORS[category]?.bar || '#4f46e5';

          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                active
                  ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-100 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: barColor }}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-semibold text-slate-500">{pct}%</span>
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">{category}</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {stat.completed} of {stat.total} completed
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: barColor }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Category Tasks */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{selectedCategory} Tasks</h2>
          <p className="text-xs text-slate-500">
            Showing all tasks assigned to the {selectedCategory} category
          </p>
        </div>
        <Button onClick={() => openCreateModal(selectedCategory)}>
          <Plus className="h-4 w-4" /> Add {selectedCategory} Task
        </Button>
      </div>

      {tasksLoading ? (
        <LoadingSpinner label={`Loading ${selectedCategory} tasks...`} />
      ) : tasks.length === 0 ? (
        <EmptyState
          title={`No tasks in ${selectedCategory}`}
          description={`Create your first task under ${selectedCategory} to stay organized.`}
          actionLabel={`Add ${selectedCategory} Task`}
          onAction={() => openCreateModal(selectedCategory)}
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
              onView={setDetailTask}
            />
          ))}
        </div>
      )}

      <TaskDetailModal
        task={detailTask}
        isOpen={Boolean(detailTask)}
        onClose={() => setDetailTask(null)}
        onEdit={openEditModal}
        onDelete={setTaskToDelete}
      />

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
