import { useEffect, useState } from 'react';
import { PRIORITIES, PROJECT_STATUSES, useApp } from '../context/AppContext';
import { getTodayISO, offsetDateISO } from '../utils/dateUtils';
import Avatar from './Avatar';
import Modal from './Modal';

export default function ProjectModal({ open, onClose, editingProject }) {
  const { members, addProject, updateProject } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(getTodayISO());
  const [dueDate, setDueDate] = useState(offsetDateISO(14));
  const [status, setStatus] = useState('Planning');
  const [priority, setPriority] = useState('Medium');
  const [memberIds, setMemberIds] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setName(editingProject.name);
      setDescription(editingProject.description);
      setStartDate(editingProject.startDate);
      setDueDate(editingProject.dueDate);
      setStatus(editingProject.status);
      setPriority(editingProject.priority);
      setMemberIds(editingProject.memberIds);
    } else {
      setName('');
      setDescription('');
      setStartDate(getTodayISO());
      setDueDate(offsetDateISO(21));
      setStatus('Planning');
      setPriority('Medium');
      setMemberIds(members.slice(0, 2).map((m) => m.id));
    }
    setError('');
  }, [open, editingProject, members]);

  const toggleMember = (id) => {
    setMemberIds((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }
    if (!startDate || !dueDate) {
      setError('Both start date and due date are required.');
      return;
    }
    if (dueDate < startDate) {
      setError('Due date cannot be earlier than start date.');
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || 'No description provided.',
      startDate,
      dueDate,
      status,
      priority,
      memberIds,
    };

    if (editingProject) {
      updateProject(editingProject.id, payload);
    } else {
      addProject(payload);
    }
    onClose();
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500';
  const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingProject ? 'Edit Project' : 'Create New Project'}
      description={
        editingProject
          ? 'Update project scope, schedule, and assigned team members.'
          : 'Progress will automatically calculate from tasks assigned to this project.'
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="project-name" className={labelClass}>
            Project Name
          </label>
          <input
            id="project-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Customer Onboarding Flow"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="project-desc" className={labelClass}>
            Description
          </label>
          <textarea
            id="project-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Summarize project objectives, deliverables, and key outcomes..."
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="project-start" className={labelClass}>
              Start Date
            </label>
            <input
              id="project-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="project-due" className={labelClass}>
              Due Date
            </label>
            <input
              id="project-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="project-status" className={labelClass}>
              Status
            </label>
            <select
              id="project-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={inputClass}
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="project-priority" className={labelClass}>
              Priority
            </label>
            <select
              id="project-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className={inputClass}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className={labelClass}>Assigned Team Members</span>
          {members.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No team members available yet. Add members from the Team Members page.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {members.map((member) => {
                const checked = memberIds.includes(member.id);
                return (
                  <label
                    key={member.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 transition-colors ${
                      checked
                        ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/40'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMember(member.id)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <Avatar name={member.name} src={member.avatar} size="xs" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {member.name}
                      </div>
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {member.role}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            {editingProject ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
