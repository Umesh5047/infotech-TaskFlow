import { Calendar, GripVertical, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatMonthDay, isTaskOverdue } from '../utils/dateUtils';
import Avatar from './Avatar';
import { OverdueLabel, PriorityText } from './StatusIndicator';

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  dragHandleProps,
  isDragging = false,
}) {
  const { getMemberById, getProjectById } = useApp();
  const member = task.assigneeId ? getMemberById(task.assigneeId) : undefined;
  const project = getProjectById(task.projectId);
  const overdue = isTaskOverdue(task.dueDate, task.status);

  return (
    <div
      className={`group rounded-lg border bg-white p-4 transition-colors dark:bg-slate-900 ${
        isDragging
          ? 'border-indigo-400 shadow-lg ring-2 ring-indigo-500/20 dark:border-indigo-500'
          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          {dragHandleProps && (
            <button
              type="button"
              {...dragHandleProps}
              aria-label={`Drag ${task.title}`}
              className="-ml-1.5 inline-flex h-6 w-5 shrink-0 cursor-grab items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing dark:hover:bg-slate-800 dark:hover:text-slate-300"
            >
              <GripVertical className="h-3.5 w-3.5" />
            </button>
          )}
          <span className="truncate">{project ? project.name : 'No project'}</span>
          <span aria-hidden="true">·</span>
          <PriorityText priority={task.priority} />
        </div>
        {(onEdit || onDelete) && (
          <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 focus-within:opacity-100">
            {onEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(task);
                }}
                aria-label={`Edit ${task.title}`}
                className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task);
                }}
                aria-label={`Delete ${task.title}`}
                className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <h4 className="mt-2 font-display text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
        {task.title}
      </h4>

      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {task.description}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="flex min-w-0 items-center gap-2">
          {member ? (
            <>
              <Avatar name={member.name} src={member.avatar} size="xs" />
              <span className="truncate text-xs text-slate-600 dark:text-slate-400">
                {member.name.split(' ')[0]}
              </span>
            </>
          ) : (
            <span className="text-xs text-slate-400">Unassigned</span>
          )}
        </div>

        <div className="shrink-0 tabular-nums">
          {overdue ? (
            <OverdueLabel label={formatMonthDay(task.dueDate)} />
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>{formatMonthDay(task.dueDate)}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
