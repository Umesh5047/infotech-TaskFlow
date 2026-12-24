import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CalendarClock,
  CheckCheck,
  CheckSquare,
  FolderKanban,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Users,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';

const ROUTE_TITLES = {
  '/': 'Dashboard',
  '/projects': 'Projects',
  '/tasks': 'My Tasks',
  '/kanban': 'Kanban Board',
  '/calendar': 'Calendar',
  '/team': 'Team Members',
  '/settings': 'Settings',
};

export default function Navbar({ onOpenMobileMenu }) {
  const {
    projects,
    tasks,
    members,
    settings,
    toggleTheme,
    alerts,
    unreadAlertCount,
    markAlertRead,
    markAllAlertsRead,
    getProjectById,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const alertsRef = useRef(null);
  const profileRef = useRef(null);

  const currentMember = members.find(
    (m) => m.email.toLowerCase() === settings.email.toLowerCase()
  );

  const pageTitle = useMemo(() => {
    if (location.pathname.startsWith('/projects/')) {
      const id = location.pathname.split('/')[2];
      const project = getProjectById(id);
      return project ? project.name : 'Project Details';
    }
    return ROUTE_TITLES[location.pathname] || 'Dashboard';
  }, [location.pathname, getProjectById]);

  const isProjectDetail = location.pathname.startsWith('/projects/');

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { projects: [], tasks: [], members: [] };
    return {
      projects: projects
        .filter((p) => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q))
        .slice(0, 4),
      tasks: tasks
        .filter((t) => t.title.toLowerCase().includes(q) || t.id.toLowerCase().includes(q))
        .slice(0, 4),
      members: members
        .filter((m) => m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q))
        .slice(0, 3),
    };
  }, [query, projects, tasks, members]);

  const hasResults =
    searchResults.projects.length > 0 ||
    searchResults.tasks.length > 0 ||
    searchResults.members.length > 0;

  useEffect(() => {
    const handleClickOutside = (e) => {
      const target = e.target;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
      if (alertsRef.current && !alertsRef.current.contains(target)) setAlertsOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          {isProjectDetail ? (
            <>
              <Link
                to="/projects"
                className="hidden text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 sm:inline whitespace-nowrap"
              >
                Projects
              </Link>
              <span className="hidden text-slate-300 dark:text-slate-600 sm:inline">/</span>
              <span className="truncate font-display font-semibold text-slate-900 dark:text-slate-100">
                {pageTitle}
              </span>
            </>
          ) : (
            <span className="truncate font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {pageTitle}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div ref={searchRef} className="relative hidden md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search projects, tasks, people..."
              aria-label="Global workspace search"
              className="h-9 w-60 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:bg-slate-900 lg:w-72"
            />
          </div>

          {searchOpen && query.trim().length > 0 && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
              {!hasResults ? (
                <div className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matches found for &ldquo;{query.trim()}&rdquo;
                </div>
              ) : (
                <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                  {searchResults.projects.length > 0 && (
                    <div className="p-2">
                      <div className="px-2 py-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        Projects
                      </div>
                      {searchResults.projects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            navigate(`/projects/${p.id}`);
                            setSearchOpen(false);
                            setQuery('');
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <FolderKanban className="h-4 w-4 shrink-0 text-slate-400" />
                          <span className="flex-1 truncate">{p.name}</span>
                          <span className="font-mono text-xs text-slate-400">{p.progress}%</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.tasks.length > 0 && (
                    <div className="p-2">
                      <div className="px-2 py-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        Tasks
                      </div>
                      {searchResults.tasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            navigate(`/tasks?q=${encodeURIComponent(t.title)}`);
                            setSearchOpen(false);
                            setQuery('');
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <CheckSquare className="h-4 w-4 shrink-0 text-slate-400" />
                          <span className="flex-1 truncate">{t.title}</span>
                          <span className="text-xs text-slate-400 whitespace-nowrap">{t.status}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.members.length > 0 && (
                    <div className="p-2">
                      <div className="px-2 py-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        Team Members
                      </div>
                      {searchResults.members.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            navigate('/team');
                            setSearchOpen(false);
                            setQuery('');
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Users className="h-4 w-4 shrink-0 text-slate-400" />
                          <span className="flex-1 truncate">{m.name}</span>
                          <span className="truncate text-xs text-slate-400">{m.role}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={settings.theme === 'dark' ? 'Light mode' : 'Dark mode'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {settings.theme === 'dark' ? (
            <Sun className="h-[18px] w-[18px]" />
          ) : (
            <Moon className="h-[18px] w-[18px]" />
          )}
        </button>

        <div ref={alertsRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setAlertsOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Open notifications"
            className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadAlertCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 font-mono text-[10px] font-semibold text-white">
                {unreadAlertCount > 9 ? '9+' : unreadAlertCount}
              </span>
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Deadline Alerts
                </h3>
                {unreadAlertCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAlertsRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              {alerts.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  All caught up. No overdue or urgent deadlines.
                </div>
              ) : (
                <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                  {alerts.map((alert) => (
                    <button
                      key={alert.id}
                      type="button"
                      onClick={() => {
                        markAlertRead(alert.id);
                        setAlertsOpen(false);
                        navigate(alert.targetUrl);
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70 ${
                        alert.read ? 'opacity-65' : ''
                      }`}
                    >
                      {alert.kind === 'overdue' ? (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      ) : (
                        <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {alert.title}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {alert.subtitle}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setAlertsOpen(false);
            }}
            aria-label="Open profile menu"
            className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Avatar name={settings.name} src={currentMember?.avatar} size="sm" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {settings.name}
                </div>
                <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {settings.email}
                </div>
              </div>
              <div className="p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/tasks');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <CheckSquare className="h-4 w-4 text-slate-400" />
                  <span>My Tasks</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  <span>Workspace Settings</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
