import { useEffect, useState } from 'react';
import { Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/Modal';
import { useApp } from '../context/AppContext';

export default function Settings() {
  const {
    settings,
    updateProfile,
    setTheme,
    updateNotificationPrefs,
    resetToSampleData,
    clearAllData,
    projects,
    tasks,
    members,
  } = useApp();

  const [name, setName] = useState(settings.name);
  const [email, setEmail] = useState(settings.email);
  const [role, setRole] = useState(settings.role);
  const [profileError, setProfileError] = useState('');

  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setName(settings.name);
    setEmail(settings.email);
    setRole(settings.role);
  }, [settings.name, settings.email, settings.role]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setProfileError('Name cannot be empty.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setProfileError('Please enter a valid email address.');
      return;
    }
    setProfileError('');
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      role: role.trim() || 'Workspace Member',
    });
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';
  const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300';

  const notificationItems = [
    {
      key: 'overdueAlerts',
      title: 'Overdue Task Alerts',
      description: 'Show past-due tasks in the header notification menu.',
    },
    {
      key: 'upcomingDeadlines',
      title: 'Upcoming Deadlines',
      description: 'Alert when tasks are due within the next 3 days.',
    },
    {
      key: 'projectUpdates',
      title: 'Project Activity Updates',
      description: 'Keep project milestones highlighted inside workspace activity.',
    },
    {
      key: 'toastNotifications',
      title: 'In-App Toast Notifications',
      description: 'Display brief confirmation banners after creating, editing, or moving items.',
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Personalize your profile, visual theme, notifications, and stored browser data.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          User Profile
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Displayed across the sidebar, dashboard greeting, and navigation menu.
        </p>

        <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
          {profileError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
              {profileError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="settings-name" className={labelClass}>
                Full Name
              </label>
              <input
                id="settings-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="settings-role" className={labelClass}>
                Job Role
              </label>
              <input
                id="settings-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="settings-email" className={labelClass}>
              Email Address
            </label>
            <input
              id="settings-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              Save Profile
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Appearance
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Choose between a bright canvas or a low-glare dark workspace theme.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-3.5 rounded-xl border p-4 text-left transition-colors ${
              settings.theme === 'light'
                ? 'border-indigo-500 bg-indigo-50/60 dark:border-indigo-500 dark:bg-indigo-950/30'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60'
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800">
              <Sun className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Light Mode
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Crisp neutral gray canvas
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-3.5 rounded-xl border p-4 text-left transition-colors ${
              settings.theme === 'dark'
                ? 'border-indigo-500 bg-indigo-50/60 dark:border-indigo-500 dark:bg-indigo-950/30'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60'
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-indigo-300">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Dark Mode
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Deep slate low-light UI
              </div>
            </div>
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Notification Preferences
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Control which deadline alerts and confirmation notices appear in TaskFlow.
        </p>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {notificationItems.map((item) => {
            const enabled = settings.notifications[item.key];
            return (
              <div key={item.key} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {item.description}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.title}
                  onClick={() => updateNotificationPrefs({ [item.key]: !enabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Application Data
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          All records are saved locally in your browser via LocalStorage. Currently storing{' '}
          <span className="font-medium text-slate-700 tabular-nums dark:text-slate-200">
            {projects.length} projects
          </span>
          ,{' '}
          <span className="font-medium text-slate-700 tabular-nums dark:text-slate-200">
            {tasks.length} tasks
          </span>
          , and{' '}
          <span className="font-medium text-slate-700 tabular-nums dark:text-slate-200">
            {members.length} team members
          </span>
          .
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restore Sample Data</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/80 dark:bg-rose-950/50 dark:text-rose-400 dark:hover:bg-rose-950"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All Data</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetToSampleData}
        title="Restore Sample Data"
        message="This will replace your current projects, tasks, and team members with the original TaskFlow sample dataset."
        confirmLabel="Restore Samples"
        destructive={false}
      />

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={clearAllData}
        title="Clear All Application Data"
        message="This will permanently erase all projects, tasks, team members, and activity history saved in this browser. Your name and theme preference will be kept."
        confirmLabel="Clear Everything"
      />
    </div>
  );
}
