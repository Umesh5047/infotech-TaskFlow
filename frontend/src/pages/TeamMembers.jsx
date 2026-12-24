import { useMemo, useState } from 'react';
import { Mail, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import MemberModal from '../components/MemberModal';
import { ConfirmDialog } from '../components/Modal';
import { useApp } from '../context/AppContext';

export default function TeamMembers() {
  const { members, projects, tasks, deleteMember } = useApp();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [deletingMember, setDeletingMember] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
    );
  }, [members, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Team Members
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage collaborators, job roles, and project workload assignments.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search team..."
              className="h-9 w-48 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:w-56"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingMember(null);
              setModalOpen(true);
            }}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
          <Users className="h-9 w-9 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {members.length === 0 ? 'No team members yet' : 'No matching team members'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {members.length === 0
              ? 'Add collaborators so you can assign projects and tasks across your team.'
              : 'Try a different search query.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((member) => {
            const memberProjects = projects.filter((p) => p.memberIds.includes(member.id));
            const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
            const completedCount = memberTasks.filter((t) => t.status === 'Completed').length;

            return (
              <article
                key={member.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <Avatar name={member.name} src={member.avatar} size="lg" />
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                        {member.name}
                      </h2>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {member.role}
                      </p>
                      <a
                        href={`mailto:${member.email}`}
                        className="mt-1 inline-flex max-w-full items-center gap-1.5 truncate text-xs text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="truncate">{member.email}</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMember(member);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${member.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingMember(member)}
                      aria-label={`Delete ${member.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 border-y border-slate-100 py-3.5 text-center dark:border-slate-800">
                  <div>
                    <div className="font-display text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {memberProjects.length}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Projects</div>
                  </div>
                  <div>
                    <div className="font-display text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {memberTasks.length}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Tasks</div>
                  </div>
                  <div>
                    <div className="font-display text-lg font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                      {completedCount}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Completed</div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Assigned Projects
                  </div>
                  {memberProjects.length === 0 ? (
                    <p className="mt-1.5 text-xs text-slate-400">No projects assigned yet.</p>
                  ) : (
                    <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {memberProjects.map((p, idx) => (
                        <span key={p.id} className="inline-flex items-center gap-2">
                          <Link
                            to={`/projects/${p.id}`}
                            className="hover:text-indigo-600 hover:underline dark:hover:text-indigo-400"
                          >
                            {p.name}
                          </Link>
                          {idx < memberProjects.length - 1 && (
                            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <MemberModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editingMember={editingMember}
      />

      <ConfirmDialog
        open={Boolean(deletingMember)}
        onClose={() => setDeletingMember(null)}
        onConfirm={() => deletingMember && deleteMember(deletingMember.id)}
        title="Remove Team Member"
        message={`Are you sure you want to remove ${deletingMember?.name} from the workspace? Their assigned tasks will become unassigned.`}
        confirmLabel="Remove Member"
      />
    </div>
  );
}
