import { AlertCircle, ArrowDown, ArrowRight, ArrowUp, CheckCircle2, Circle, Clock, PauseCircle } from 'lucide-react';

export function ProjectStatusText({ status }) {
  switch (status) {
    case 'Completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Completed</span>
        </span>
      );
    case 'In Progress':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-400 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>In Progress</span>
        </span>
      );
    case 'On Hold':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <PauseCircle className="h-3.5 w-3.5 shrink-0" />
          <span>On Hold</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
          <Circle className="h-3.5 w-3.5 shrink-0" />
          <span>Planning</span>
        </span>
      );
  }
}

export function TaskStatusText({ status }) {
  switch (status) {
    case 'Completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Completed</span>
        </span>
      );
    case 'In Progress':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>In Progress</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
          <Circle className="h-3.5 w-3.5 shrink-0" />
          <span>To Do</span>
        </span>
      );
  }
}

export function PriorityText({ priority }) {
  switch (priority) {
    case 'High':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-400 whitespace-nowrap">
          <ArrowUp className="h-3.5 w-3.5 shrink-0" />
          <span>High</span>
        </span>
      );
    case 'Medium':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          <span>Medium</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
          <ArrowDown className="h-3.5 w-3.5 shrink-0" />
          <span>Low</span>
        </span>
      );
  }
}

export function OverdueLabel({ label }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-400 whitespace-nowrap">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
