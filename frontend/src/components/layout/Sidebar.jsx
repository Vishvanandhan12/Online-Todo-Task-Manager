import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ListTodo,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  FolderKanban,
  UserCircle,
  LogOut,
  X,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

const PRIMARY_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'All Tasks', icon: ListTodo },
  { to: '/tasks/today', label: "Today's Tasks", icon: CalendarCheck },
  { to: '/tasks/upcoming', label: 'Upcoming Tasks', icon: CalendarClock },
  { to: '/tasks/completed', label: 'Completed Tasks', icon: CheckCircle2 },
];

const SECONDARY_NAV = [
  { to: '/categories', label: 'Categories', icon: FolderKanban },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

export default function Sidebar({ isOpen, onClose, user, onLogout }) {
  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const renderLink = ({ to, label, icon: Icon }) => (
    <NavLink
      key={to}
      to={to}
      end={to === '/tasks' || to === '/dashboard'}
      onClick={onClose}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
          isActive
            ? 'bg-indigo-600/20 text-white ring-1 ring-indigo-500/40 shadow-xs'
            : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`h-4.5 w-4.5 shrink-0 transition-colors ${
              isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'
            }`}
          />
          <span className="truncate">{label}</span>
          {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-400" />}
        </>
      )}
    </NavLink>
  );

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-66 flex-col border-r border-slate-800/80 bg-slate-950 text-slate-200 transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <BrandLogo size="sm" dark subtitle="Workspace" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3.5 py-5" aria-label="Sidebar Navigation">
          <div className="space-y-1">
            <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Workspace
            </p>
            {PRIMARY_NAV.map(renderLink)}
          </div>

          <div className="space-y-1">
            <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Manage
            </p>
            {SECONDARY_NAV.map(renderLink)}
          </div>
        </nav>

        {/* User Footer + Logout */}
        <div className="border-t border-slate-800/80 p-3.5">
          <div className="mb-2.5 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-xs">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="truncate text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
