import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import TaskFormModal from '../tasks/TaskFormModal';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import * as taskService from '../../services/taskService';

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/tasks': 'All Tasks',
  '/tasks/today': "Today's Tasks",
  '/tasks/upcoming': 'Upcoming Tasks',
  '/tasks/completed': 'Completed Tasks',
  '/tasks/pending': 'Pending Tasks',
  '/tasks/overdue': 'Overdue Tasks',
  '/tasks/high-priority': 'High Priority Tasks',
  '/categories': 'Categories',
  '/profile': 'Profile & Settings',
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultCategory, setDefaultCategory] = useState('Personal');
  const [refreshTick, setRefreshTick] = useState(0);
  const [reminders, setReminders] = useState({ overdueList: [], upcomingDeadlines: [] });

  const pageTitle = ROUTE_TITLES[location.pathname] || 'TaskFlow';

  const triggerRefresh = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadReminders() {
      try {
        const stats = await taskService.getDashboardStats();
        if (active) {
          setReminders({
            overdueList: stats.overdueList || [],
            upcomingDeadlines: stats.upcomingDeadlines || [],
          });
        }
      } catch {
        // Non-blocking reminder fetch
      }
    }
    loadReminders();
    return () => {
      active = false;
    };
  }, [refreshTick]);

  const openCreateModal = useCallback((presetCategory = 'Personal') => {
    setEditingTask(null);
    setDefaultCategory(presetCategory);
    setTaskModalOpen(true);
  }, []);

  const openEditModal = useCallback((task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  }, []);

  const handleTaskSaved = useCallback(() => {
    setTaskModalOpen(false);
    setEditingTask(null);
    triggerRefresh();
  }, [triggerRefresh]);

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out securely.', 'Signed Out');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={pageTitle}
          onOpenMenu={() => setSidebarOpen(true)}
          onNewTask={() => openCreateModal('Personal')}
          reminders={reminders}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet
            context={{
              refreshTick,
              triggerRefresh,
              openCreateModal,
              openEditModal,
            }}
          />
        </main>
      </div>

      <TaskFormModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
        defaultCategory={defaultCategory}
        onSaved={handleTaskSaved}
      />
    </div>
  );
}
