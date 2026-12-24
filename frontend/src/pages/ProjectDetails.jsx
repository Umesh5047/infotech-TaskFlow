import { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import { ConfirmDialog } from '../components/Modal';
import ProjectModal from '../components/ProjectModal';
import { OverdueLabel, PriorityText, ProjectStatusText } from '../components/StatusIndicator';
import TaskModal from '../components/TaskModal';
import { TASK_STATUSES, useApp } from '../context/AppContext';
import { formatShortDate, isTaskOverdue } from '../utils/dateUtils';

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, getProjectById, getMemberById, deleteProject, deleteTask, moveTaskStatus } =
    useApp();

  const project = id ? getProjectById(id) : undefined;

  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [confirmDeleteProject, setConfirmDeleteProject] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const projectTasks = useMemo(
    () => (project ? tasks.filter((t) => t.projectId === project.id) : []),
    [project, tasks]
  );

  const completedTasks = projectTasks.filter((t) => t.status === 'Completed');
  const pendingTasks = projectTasks.filter((t) => t.status !== 'Completed');

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-20 text-center dark:border-slate-800 dark:bg-slate-900">
        <h1 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
          Project not found
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          This project may have been deleted or the URL is invalid.
        </p>
        <Link
          to="/projects"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  const assignedMembers = project.memberIds.map((mid) => getMemberById(mid)).filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Projects</span>
          </Link>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">{project.id}</span>
            <span aria-hidden="true">·</span>
            <ProjectStatusText status={project.status} />
            <span aria-hidden="true">·</span>
            <PriorityText priority={project.priority} />
          </div>

          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            {project.name}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {project.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setEditProjectOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Pencil className="h-4 w-4" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteProject(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900/70 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/60 whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Progress</div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-2xl font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
              {project.progress}%
            </span>
            <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {completedTasks.length}/{projectTasks.length} done
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Completed Tasks
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
            {completedTasks.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Closed deliverables</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Pending Tasks
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-amber-600 tabular-nums dark:text-amber-400">
            {pendingTasks.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            To Do & In Progress
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Schedule</div>
          <div className="mt-2 space-y-1 text-xs text-slate-700 tabular-nums dark:text-slate-300">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Start</span>
              <span className="font-medium">{formatShortDate(project.startDate)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Due</span>
              <span className="font-medium">{formatShortDate(project.dueDate)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Project Tasks
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {projectTasks.length} total · {completedTasks.length} completed ·{' '}
                {pendingTasks.length} remaining
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Task</span>
            </button>
          </div>

          {projectTasks.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No tasks linked to this project yet. Add a task to start tracking progress.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Task</th>
                    <th className="px-4 py-3">Assignee</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Due</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {projectTasks.map((task) => {
                    const member = task.assigneeId ? getMemberById(task.assigneeId) : undefined;
                    const overdue = isTaskOverdue(task.dueDate, task.status);
                    return (
                      <tr
                        key={task.id}
                        className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-3.5">
                          <div
                            className={`font-medium ${
                              task.status === 'Completed'
                                ? 'text-slate-400 line-through dark:text-slate-500'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {task.title}
                          </div>
                          <div className="mt-0.5 font-mono text-xs text-slate-400">{task.id}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          {member ? (
                            <div className="flex items-center gap-2">
                              <Avatar name={member.name} src={member.avatar} size="xs" />
                              <span className="text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                {member.name}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">Unassigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <PriorityText priority={task.priority} />
                        </td>
                        <td className="px-4 py-3.5 tabular-nums">
                          {overdue ? (
                            <OverdueLabel label={formatShortDate(task.dueDate)} />
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              <Calendar className="h-3.5 w-3.5 shrink-0" />
                              <span>{formatShortDate(task.dueDate)}</span>
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={task.status}
                            aria-label={`Change status for ${task.title}`}
                            onChange={(e) => moveTaskStatus(task.id, e.target.value)}
                            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            {TASK_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTask(task);
                                setTaskModalOpen(true);
                              }}
                              aria-label={`Edit ${task.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingTask(task)}
                              aria-label={`Delete ${task.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Assigned Team
            </h2>
            <button
              type="button"
              onClick={() => setEditProjectOpen(true)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              Manage
            </button>
          </div>

          {assignedMembers.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No team members assigned yet.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {assignedMembers.map((member) => {
                const count = projectTasks.filter((t) => t.assigneeId === member.id).length;
                return (
                  <li key={member.id} className="flex items-center gap-3 px-5 py-3.5">
                    <Avatar name={member.name} src={member.avatar} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {member.name}
                      </div>
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {member.role}
                      </div>
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400 whitespace-nowrap">
                      {count} {count === 1 ? 'task' : 'tasks'}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <ProjectModal
        open={editProjectOpen}
        onClose={() => setEditProjectOpen(false)}
        editingProject={project}
      />

      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        editingTask={editingTask}
        defaultProjectId={project.id}
      />

      <ConfirmDialog
        open={confirmDeleteProject}
        onClose={() => setConfirmDeleteProject(false)}
        onConfirm={() => {
          deleteProject(project.id);
          navigate('/projects');
        }}
        title="Delete Project"
        message={`Are you sure you want to delete "${project.name}" and all ${projectTasks.length} linked tasks?`}
        confirmLabel="Delete Project"
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={() => deletingTask && deleteTask(deletingTask.id)}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"?`}
        confirmLabel="Delete Task"
      />
    </div>
  );
}
