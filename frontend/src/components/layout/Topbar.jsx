import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Plus, Bell, AlertCircle, Clock, Sparkles } from 'lucide-react';
import Button from '../common/Button';
import { formatDate } from '../../utils/dateUtils';

export default function Topbar({
  title,
  onOpenMenu,
  onNewTask,
  reminders = { overdueList: [], upcomingDeadlines: [] },
}) {
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);

  const overdueCount = reminders?.overdueList?.length || 0;
  const upcomingCount = reminders?.upcomingDeadlines?.length || 0;
  const alertCount = overdueCount + upcomingCount;

  useEffect(() => {
    function handleClickOutside(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2.5">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            {title}
          </h1>
          <span className="hidden items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 md:inline-flex">
            <Sparkles className="h-3 w-3 text-indigo-500" /> Live Sync
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Reminders Popover */}
        <div className="relative" ref={bellRef}>
          <button
            type="button"
            onClick={() => setBellOpen((prev) => !prev)}
            aria-label="Task deadline reminders"
            className="relative rounded-xl border border-slate-200/90 bg-white p-2 text-slate-600 shadow-2xs transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
          >
            <Bell className="h-5 w-5" />
            {alertCount > 0 && (
              <span
                className={`absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white shadow-xs ${
                  overdueCount > 0 ? 'bg-rose-600' : 'bg-amber-500'
                }`}
              >
                {alertCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Task Reminders</h3>
                <Link
                  to="/tasks/overdue"
                  onClick={() => setBellOpen(false)}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View overdue
                </Link>
              </div>

              {alertCount === 0 ? (
                <p className="py-5 text-center text-xs text-slate-500">
                  You&apos;re all caught up! No overdue or imminent deadlines.
                </p>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {reminders.overdueList.map((task) => (
                    <Link
                      key={task._id}
                      to="/tasks/overdue"
                      onClick={() => setBellOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl bg-rose-50/80 p-2.5 transition-colors hover:bg-rose-50"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-900">{task.title}</p>
                        <p className="text-[11px] text-rose-700">
                          Overdue · Was due {formatDate(task.dueDate)}
                        </p>
                      </div>
                    </Link>
                  ))}

                  {reminders.upcomingDeadlines.map((task) => (
                    <Link
                      key={task._id}
                      to="/tasks/upcoming"
                      onClick={() => setBellOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl bg-amber-50/80 p-2.5 transition-colors hover:bg-amber-50"
                    >
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-900">{task.title}</p>
                        <p className="text-[11px] text-amber-700">
                          Due {formatDate(task.dueDate)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <Button onClick={onNewTask} size="md">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add New Task</span>
          <span className="sm:hidden">New</span>
        </Button>
      </div>
    </header>
  );
}
