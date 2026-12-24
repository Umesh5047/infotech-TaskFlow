import { Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatMonthDay } from '../utils/dateUtils';
import Avatar from './Avatar';
import { PriorityText, ProjectStatusText } from './StatusIndicator';

export default function ProjectCard({ project, onEdit, onDelete }) {
  const { tasks, getMemberById } = useApp();
  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const completedCount = projectTasks.filter((t) => t.status === 'Completed').length;
  const members = project.memberIds.map((id) => getMemberById(id)).filter(Boolean);

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">{project.id}</span>
            <span aria-hidden="true">·</span>
            <PriorityText priority={project.priority} />
          </div>
          <Link
            to={`/projects/${project.id}`}
            className="mt-1.5 block truncate font-display text-base font-semibold text-slate-900 transition-colors hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
          >
            {project.name}
          </Link>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Link
            to={`/projects/${project.id}`}
            title="View project details"
            aria-label={`View ${project.name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => onEdit(project)}
            title="Edit project"
            aria-label={`Edit ${project.name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(project)}
            title="Delete project"
            aria-label={`Delete ${project.name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {project.description}
      </p>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs">
          <ProjectStatusText status={project.status} />
          <span className="font-mono font-medium text-slate-700 tabular-nums dark:text-slate-300">
            {project.progress}%
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              project.status === 'Completed'
                ? 'bg-emerald-500'
                : project.status === 'On Hold'
                  ? 'bg-amber-500'
                  : 'bg-indigo-600 dark:bg-indigo-500'
            }`}
            style={{ width: `${project.progress}%` }}
          />
        </div>
        <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {completedCount} of {projectTasks.length} {projectTasks.length === 1 ? 'task' : 'tasks'}{' '}
          completed
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex -space-x-2">
          {members.length === 0 ? (
            <span className="text-xs text-slate-400">Unassigned</span>
          ) : (
            members.slice(0, 4).map((member) => (
              <Avatar key={member.id} name={member.name} src={member.avatar} size="sm" />
            ))
          )}
          {members.length > 4 && (
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600 ring-2 ring-white dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-900">
              +{members.length - 4}
            </span>
          )}
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span>Due {formatMonthDay(project.dueDate)}</span>
        </div>
      </div>
    </article>
  );
}
