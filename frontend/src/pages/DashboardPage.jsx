import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ListTodo,
  CheckCircle2,
  Clock,
  Loader2,
  AlertTriangle,
  TrendingUp,
  Plus,
  RefreshCw,
  CalendarDays,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import * as taskService from '../services/taskService';
import StatCard from '../components/dashboard/StatCard';
import TaskCompletionChart from '../components/dashboard/TaskCompletionChart';
import RecentTasks from '../components/dashboard/RecentTasks';
import UpcomingDeadlines from '../components/dashboard/UpcomingDeadlines';
import ReminderBanner from '../components/dashboard/ReminderBanner';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { refreshTick, triggerRefresh, openCreateModal, openEditModal } = useOutletContext();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    try {
      setError('');
      const data = await taskService.getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, refreshTick]);

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await taskService.updateTaskStatus(task._id, nextStatus);
      toast.success(
        nextStatus === 'Completed'
          ? `"${task.title}" marked as completed!`
          : `"${task.title}" moved back to pending.`
      );
      triggerRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading && !stats) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  if (error && !stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-rose-600">{error}</p>
        <Button variant="secondary" onClick={fetchStats} className="mt-4">
          <RefreshCw className="h-4 w-4" /> Try Again
        </Button>
      </div>
    );
  }

  const summary = stats?.summary || {};
  const firstName = user?.name?.split(' ')[0] || 'there';
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Executive Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 p-6 text-white shadow-md sm:p-7">
        <div className="pointer-events-none absolute -top-16 right-8 h-52 w-52 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-200">
              <CalendarDays className="h-3.5 w-3.5 text-indigo-300" />
              {todayFormatted}
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back, {firstName}
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              You have{' '}
              <span className="font-semibold text-white">
                {summary.dueTodayTasks || 0} tasks due today
              </span>{' '}
              and{' '}
              <span className="font-semibold text-white">
                {(summary.pendingTasks || 0) + (summary.inProgressTasks || 0)} active tasks
              </span>{' '}
              in progress.
            </p>
          </div>

          <Button onClick={() => openCreateModal('Personal')} size="lg" className="shrink-0">
            <Plus className="h-4 w-4" />
            Add New Task
          </Button>
        </div>
      </div>

      {/* Overdue & Approaching Deadlines Alerts */}
      <ReminderBanner
        overdueCount={summary.overdueTasks || 0}
        dueSoonCount={summary.dueSoonTasks || 0}
      />

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Total Tasks"
          value={summary.totalTasks ?? 0}
          subtitle="All tasks"
          icon={ListTodo}
          tone="indigo"
          to="/tasks"
        />
        <StatCard
          title="Completed"
          value={summary.completedTasks ?? 0}
          subtitle="Finished tasks"
          icon={CheckCircle2}
          tone="emerald"
          to="/tasks/completed"
        />
        <StatCard
          title="Pending"
          value={summary.pendingTasks ?? 0}
          subtitle="Waiting to start"
          icon={Clock}
          tone="amber"
          to="/tasks/pending"
        />
        <StatCard
          title="In Progress"
          value={summary.inProgressTasks ?? 0}
          subtitle="Currently active"
          icon={Loader2}
          tone="sky"
          to="/tasks"
        />
        <StatCard
          title="Overdue"
          value={summary.overdueTasks ?? 0}
          subtitle="Past due date"
          icon={AlertTriangle}
          tone="rose"
          to="/tasks/overdue"
        />
        <StatCard
          title="Completion"
          value={`${summary.completionPercentage ?? 0}%`}
          subtitle="Overall rate"
          icon={TrendingUp}
          tone="violet"
        />
      </div>

      {/* Charts */}
      <TaskCompletionChart
        summary={summary}
        byCategory={stats?.byCategory || []}
        byPriority={stats?.byPriority || []}
      />

      {/* Recent Tasks & Upcoming Deadlines */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RecentTasks
          tasks={stats?.recentTasks || []}
          onToggleComplete={handleToggleComplete}
          onEditTask={openEditModal}
        />
        <UpcomingDeadlines
          deadlines={stats?.upcomingDeadlines || []}
          onEditTask={openEditModal}
        />
      </div>
    </div>
  );
}
