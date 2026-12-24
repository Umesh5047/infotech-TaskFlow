import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  ListTodo,
  Plus,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Avatar from '../components/Avatar';
import ProjectModal from '../components/ProjectModal';
import StatCard from '../components/StatCard';
import { OverdueLabel, PriorityText } from '../components/StatusIndicator';
import TaskModal from '../components/TaskModal';
import { useApp } from '../context/AppContext';
import { formatRelativeTime, getRelativeDueLabel, isTaskOverdue } from '../utils/dateUtils';

export default function Dashboard() {
  const { projects, tasks, activities, settings, stats, getMemberById, getProjectById } = useApp();
  const navigate = useNavigate();

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const isDark = settings.theme === 'dark';
  const gridStroke = isDark ? '#1e293b' : '#f1f5f9';
  const axisTick = isDark ? '#94a3b8' : '#64748b';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#e2e8f0',
    borderRadius: '0.5rem',
    color: isDark ? '#f1f5f9' : '#0f172a',
    fontSize: '12px',
    boxShadow: '0 8px 20px -4px rgba(15, 23, 42, 0.15)',
  };

  const progressChartData = useMemo(
    () =>
      projects.map((p) => ({
        name: p.name.length > 16 ? `${p.name.slice(0, 15)}…` : p.name,
        fullName: p.name,
        progress: p.progress,
      })),
    [projects]
  );

  const distributionData = useMemo(
    () =>
      [
        { name: 'Completed', value: stats.completedTasks, color: '#10b981' },
        { name: 'In Progress', value: stats.inProgressTasks, color: '#f59e0b' },
        { name: 'To Do', value: stats.pendingTasks, color: '#6366f1' },
      ].filter((item) => item.value > 0),
    [stats.completedTasks, stats.inProgressTasks, stats.pendingTasks]
  );

  const upcomingDeadlines = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== 'Completed' && t.dueDate)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 6),
    [tasks]
  );

  const firstName = settings.name.split(' ')[0] || 'there';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Here is the live overview across {stats.totalProjects}{' '}
            {stats.totalProjects === 1 ? 'project' : 'projects'} and {stats.totalTasks}{' '}
            {stats.totalTasks === 1 ? 'task' : 'tasks'}.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setProjectModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FolderKanban className="h-4 w-4" />
            <span>New Project</span>
          </button>
          <button
            type="button"
            onClick={() => setTaskModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total Projects"
          value={stats.totalProjects}
          helper="Active workspace"
          icon={<FolderKanban className="h-4 w-4" />}
          onClick={() => navigate('/projects')}
        />
        <StatCard
          label="Total Tasks"
          value={stats.totalTasks}
          helper="Across all boards"
          icon={<ListTodo className="h-4 w-4" />}
          onClick={() => navigate('/tasks')}
        />
        <StatCard
          label="Completed"
          value={stats.completedTasks}
          tone="emerald"
          helper={`${stats.overallProgress}% completion`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          onClick={() => navigate('/tasks?status=Completed')}
        />
        <StatCard
          label="In Progress"
          value={stats.inProgressTasks}
          tone="amber"
          helper="Currently active"
          icon={<Clock className="h-4 w-4" />}
          onClick={() => navigate('/tasks?status=In%20Progress')}
        />
        <StatCard
          label="Pending"
          value={stats.pendingTasks}
          tone="indigo"
          helper="Queued in To Do"
          icon={<ListTodo className="h-4 w-4" />}
          onClick={() => navigate('/tasks?status=To%20Do')}
        />
        <StatCard
          label="Overdue"
          value={stats.overdueTasks}
          tone={stats.overdueTasks > 0 ? 'rose' : 'default'}
          helper={stats.overdueTasks > 0 ? 'Needs attention' : 'On schedule'}
          icon={<AlertCircle className="h-4 w-4" />}
          onClick={() => navigate('/calendar')}
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Overall Project Progress
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Automatically calculated from completed tasks across every project.
            </p>
          </div>
          <span className="font-display text-2xl font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
            {stats.overallProgress}%
          </span>
        </div>
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
            style={{ width: `${stats.overallProgress}%` }}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Project Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Completion percentage by project
              </p>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {progressChartData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Create a project to see progress analytics.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={progressChartData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: axisTick, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: axisTick, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={{
                      fill: isDark ? 'rgba(99, 102, 241, 0.08)' : 'rgba(99, 102, 241, 0.06)',
                    }}
                    formatter={(value) => [`${value}%`, 'Progress']}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.fullName || String(_label)
                    }
                  />
                  <Bar
                    dataKey="progress"
                    fill={isDark ? '#818cf8' : '#4f46e5'}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Task Distribution
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Breakdown by current workflow status
              </p>
            </div>
            <Link
              to="/kanban"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 whitespace-nowrap"
            >
              <span>Open board</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {distributionData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Add tasks to view workflow distribution.
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {distributionData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value, name) => [
                        `${value} ${Number(value) === 1 ? 'task' : 'tasks'}`,
                        String(name),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-2 grid w-full grid-cols-3 gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                {[
                  { label: 'Completed', value: stats.completedTasks, color: 'bg-emerald-500' },
                  { label: 'In Progress', value: stats.inProgressTasks, color: 'bg-amber-500' },
                  { label: 'To Do', value: stats.pendingTasks, color: 'bg-indigo-500' },
                ].map((item) => (
                  <div key={item.label} className="text-center">
                    <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className={`h-2 w-2 rounded-sm ${item.color}`} />
                      <span>{item.label}</span>
                    </div>
                    <div className="mt-1 font-display text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Upcoming Deadlines
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Prioritized open tasks ordered by due date
              </p>
            </div>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 whitespace-nowrap"
            >
              <span>Calendar</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No upcoming deadlines. Everything is completed.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingDeadlines.map((task) => {
                const project = getProjectById(task.projectId);
                const member = task.assigneeId ? getMemberById(task.assigneeId) : undefined;
                const overdue = isTaskOverdue(task.dueDate, task.status);
                const dueLabel = getRelativeDueLabel(task.dueDate, task.status);

                return (
                  <Link
                    key={task.id}
                    to={project ? `/projects/${project.id}` : '/tasks'}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {task.title}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{project ? project.name : 'No project'}</span>
                        <span aria-hidden="true">·</span>
                        <PriorityText priority={task.priority} />
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      {member && <Avatar name={member.name} src={member.avatar} size="xs" />}
                      <div className="min-w-[88px] text-right tabular-nums">
                        {overdue ? (
                          <OverdueLabel label={dueLabel} />
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                            <span>{dueLabel}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Activities
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest updates across projects, tasks, and team
            </p>
          </div>

          {activities.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No recent activity yet.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {activities.slice(0, 6).map((act) => (
                <li key={act.id} className="px-5 py-3.5">
                  <p className="text-sm leading-snug text-slate-800 dark:text-slate-200">
                    {act.message}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {formatRelativeTime(act.timestamp)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <ProjectModal open={projectModalOpen} onClose={() => setProjectModalOpen(false)} />
      <TaskModal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} />
    </div>
  );
}
