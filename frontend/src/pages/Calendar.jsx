import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Plus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import { OverdueLabel, PriorityText, TaskStatusText } from '../components/StatusIndicator';
import TaskModal from '../components/TaskModal';
import { useApp } from '../context/AppContext';
import {
  buildCalendarDays,
  formatShortDate,
  getRelativeDueLabel,
  getTodayISO,
  isTaskOverdue,
} from '../utils/dateUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Calendar() {
  const { tasks, projects, getMemberById, getProjectById } = useApp();

  const todayISO = getTodayISO();
  const initialDate = new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedISO, setSelectedISO] = useState(todayISO);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const calendarCells = useMemo(() => buildCalendarDays(viewYear, viewMonth), [viewYear, viewMonth]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const eventsByDate = useMemo(() => {
    const map = new Map();
    const ensure = (iso) => {
      if (!map.has(iso)) map.set(iso, { tasks: [], projects: [] });
      return map.get(iso);
    };
    tasks.forEach((t) => {
      if (t.dueDate) ensure(t.dueDate).tasks.push(t);
    });
    projects.forEach((p) => {
      if (p.dueDate) ensure(p.dueDate).projects.push(p);
    });
    return map;
  }, [tasks, projects]);

  const selectedData = eventsByDate.get(selectedISO) || { tasks: [], projects: [] };

  const upcomingItems = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== 'Completed' && t.dueDate)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 8),
    [tasks]
  );

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedISO(todayISO);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monthly timeline of project milestones, task deadlines, and overdue items.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setTaskModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Schedule Task</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {monthLabel}
            </h2>

            <div className="flex items-center gap-2">
              <div className="mr-2 hidden items-center gap-3 text-xs text-slate-500 dark:text-slate-400 sm:flex">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-rose-500" /> Overdue
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-indigo-500" /> Task
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-amber-500" /> Project
                </span>
              </div>

              <button
                type="button"
                onClick={goToday}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Today
              </button>
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2.5">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800">
            {calendarCells.map((cell) => {
              const items = eventsByDate.get(cell.iso);
              const dayTasks = items?.tasks || [];
              const dayProjects = items?.projects || [];
              const isToday = cell.iso === todayISO;
              const isSelected = cell.iso === selectedISO;
              const hasOverdue = dayTasks.some((t) => isTaskOverdue(t.dueDate, t.status));
              const totalCount = dayTasks.length + dayProjects.length;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedISO(cell.iso)}
                  className={`flex min-h-[84px] flex-col p-1.5 text-left transition-colors sm:min-h-[96px] sm:p-2 ${
                    isSelected
                      ? 'bg-indigo-50/70 ring-1 ring-inset ring-indigo-500 dark:bg-indigo-950/35 dark:ring-indigo-400'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  } ${!cell.inMonth ? 'opacity-45' : ''}`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-xs tabular-nums ${
                        isToday
                          ? 'bg-indigo-600 font-semibold text-white'
                          : 'font-medium text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {cell.date.getDate()}
                    </span>
                    {hasOverdue && (
                      <AlertCircle
                        className="h-3.5 w-3.5 text-rose-500"
                        aria-label="Contains overdue task"
                      />
                    )}
                  </div>

                  <div className="mt-1.5 space-y-1 overflow-hidden">
                    {dayProjects.slice(0, 1).map((p) => (
                      <div
                        key={p.id}
                        className="hidden truncate rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 sm:block"
                      >
                        {p.name}
                      </div>
                    ))}
                    {dayTasks.slice(0, 2).map((t) => {
                      const overdue = isTaskOverdue(t.dueDate, t.status);
                      return (
                        <div
                          key={t.id}
                          className={`hidden truncate rounded px-1.5 py-0.5 text-[11px] font-medium sm:block ${
                            overdue
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                              : t.status === 'Completed'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                          }`}
                        >
                          {t.title}
                        </div>
                      );
                    })}
                    {totalCount > 2 && (
                      <div className="hidden px-1 text-[10px] font-medium text-slate-500 sm:block">
                        +{totalCount - 2} more
                      </div>
                    )}
                    {totalCount > 0 && (
                      <div className="flex items-center gap-1 pt-0.5 sm:hidden">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            hasOverdue ? 'bg-rose-500' : 'bg-indigo-500'
                          }`}
                        />
                        <span className="font-mono text-[10px] text-slate-500">{totalCount}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="space-y-6 xl:col-span-4">
          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  {formatShortDate(selectedISO)}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedData.tasks.length + selectedData.projects.length} scheduled{' '}
                  {selectedData.tasks.length + selectedData.projects.length === 1 ? 'item' : 'items'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setTaskModalOpen(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add task</span>
              </button>
            </div>

            {selectedData.tasks.length === 0 && selectedData.projects.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <CalendarIcon className="mx-auto h-7 w-7 text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Nothing due on this date.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {selectedData.projects.map((p) => (
                  <Link
                    key={p.id}
                    to={`/projects/${p.id}`}
                    className="block px-5 py-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                      <FolderKanban className="h-3.5 w-3.5" />
                      <span>Project Deadline</span>
                    </div>
                    <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                      {p.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {p.status} · {p.progress}% complete
                    </div>
                  </Link>
                ))}

                {selectedData.tasks.map((task) => {
                  const overdue = isTaskOverdue(task.dueDate, task.status);
                  const member = task.assigneeId ? getMemberById(task.assigneeId) : undefined;
                  const project = getProjectById(task.projectId);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => {
                        setEditingTask(task);
                        setTaskModalOpen(true);
                      }}
                      className="block w-full px-5 py-3.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <TaskStatusText status={task.status} />
                        {overdue ? (
                          <OverdueLabel label="Overdue" />
                        ) : (
                          <PriorityText priority={task.priority} />
                        )}
                      </div>
                      <div className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                        {task.title}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="truncate">{project ? project.name : 'No project'}</span>
                        {member && <Avatar name={member.name} src={member.avatar} size="xs" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Upcoming & Overdue
              </h2>
            </div>
            {upcomingItems.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No open deadlines remaining.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {upcomingItems.map((t) => {
                  const overdue = isTaskOverdue(t.dueDate, t.status);
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedISO(t.dueDate);
                          const [y, m] = t.dueDate.split('-').map(Number);
                          if (y && m) {
                            setViewYear(y);
                            setViewMonth(m - 1);
                          }
                        }}
                        className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <span className="truncate text-sm text-slate-800 dark:text-slate-200">
                          {t.title}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {overdue ? (
                            <OverdueLabel label={getRelativeDueLabel(t.dueDate, t.status)} />
                          ) : (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {getRelativeDueLabel(t.dueDate, t.status)}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>

      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        editingTask={editingTask}
        defaultDueDate={selectedISO}
      />
    </div>
  );
}
