import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createEmptyData, createInitialData } from '../data/initialData';
import { generateId, getDaysFromToday, isTaskOverdue } from '../utils/dateUtils';

const STORAGE_KEY = 'taskflow_workspace_v1';

export const PROJECT_STATUSES = ['Planning', 'In Progress', 'Completed', 'On Hold'];
export const TASK_STATUSES = ['To Do', 'In Progress', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

function recalculateProjects(projects, tasks) {
  return projects.map((project) => {
    const projectTasks = tasks.filter((t) => t.projectId === project.id);
    if (projectTasks.length === 0) {
      return {
        ...project,
        progress: project.status === 'Completed' ? 100 : 0,
      };
    }
    const completed = projectTasks.filter((t) => t.status === 'Completed').length;
    const inProgress = projectTasks.filter((t) => t.status === 'In Progress').length;
    const weighted = (completed + inProgress * 0.25) / projectTasks.length;
    const computed =
      completed === projectTasks.length ? 100 : Math.min(99, Math.round(weighted * 100));
    return {
      ...project,
      progress: computed,
    };
  });
}

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (
        parsed &&
        Array.isArray(parsed.projects) &&
        Array.isArray(parsed.tasks) &&
        Array.isArray(parsed.members)
      ) {
        const defaults = createInitialData();
        const projects = recalculateProjects(parsed.projects, parsed.tasks);
        return {
          projects,
          tasks: parsed.tasks,
          members: parsed.members,
          activities: Array.isArray(parsed.activities) ? parsed.activities : [],
          settings: {
            ...defaults.settings,
            ...(parsed.settings || {}),
            notifications: {
              ...defaults.settings.notifications,
              ...(parsed.settings?.notifications || {}),
            },
          },
          readAlertIds: Array.isArray(parsed.readAlertIds) ? parsed.readAlertIds : [],
        };
      }
    }
  } catch {
    // Fallback to initial seed data if localStorage is unreadable
  }
  const initial = createInitialData();
  initial.projects = recalculateProjects(initial.projects, initial.tasks);
  return initial;
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success') => {
      if (!state.settings.notifications.toastNotifications && type !== 'error') {
        return;
      }
      const id = generateId('TST');
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [state.settings.notifications.toastNotifications]
  );

  const pushActivity = useCallback((prev, message, category) => {
    const entry = {
      id: generateId('ACT'),
      message,
      timestamp: new Date().toISOString(),
      category,
    };
    return [entry, ...prev].slice(0, 20);
  }, []);

  // Project CRUD
  const addProject = useCallback(
    (data) => {
      const newProject = {
        ...data,
        id: generateId('PRJ'),
        progress: data.status === 'Completed' ? 100 : 0,
      };
      setState((prev) => ({
        ...prev,
        projects: recalculateProjects([newProject, ...prev.projects], prev.tasks),
        activities: pushActivity(prev.activities, `Created project "${newProject.name}"`, 'project'),
      }));
      addToast(`Project "${newProject.name}" created`);
      return newProject;
    },
    [addToast, pushActivity]
  );

  const updateProject = useCallback(
    (id, data) => {
      setState((prev) => {
        const existing = prev.projects.find((p) => p.id === id);
        if (!existing) return prev;
        const updatedProjects = prev.projects.map((p) => (p.id === id ? { ...p, ...data } : p));
        return {
          ...prev,
          projects: recalculateProjects(updatedProjects, prev.tasks),
          activities: pushActivity(
            prev.activities,
            `Updated project "${data.name ?? existing.name}"`,
            'project'
          ),
        };
      });
      addToast('Project updated');
    },
    [addToast, pushActivity]
  );

  const deleteProject = useCallback(
    (id) => {
      let deletedName = '';
      setState((prev) => {
        const target = prev.projects.find((p) => p.id === id);
        if (!target) return prev;
        deletedName = target.name;
        const remainingProjects = prev.projects.filter((p) => p.id !== id);
        const remainingTasks = prev.tasks.filter((t) => t.projectId !== id);
        return {
          ...prev,
          projects: recalculateProjects(remainingProjects, remainingTasks),
          tasks: remainingTasks,
          activities: pushActivity(prev.activities, `Deleted project "${target.name}"`, 'project'),
        };
      });
      if (deletedName) addToast(`Project "${deletedName}" deleted`, 'info');
    },
    [addToast, pushActivity]
  );

  // Task CRUD
  const addTask = useCallback(
    (data) => {
      const newTask = {
        ...data,
        id: generateId('TSK'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => {
        const nextTasks = [newTask, ...prev.tasks];
        return {
          ...prev,
          tasks: nextTasks,
          projects: recalculateProjects(prev.projects, nextTasks),
          activities: pushActivity(prev.activities, `Added task "${newTask.title}"`, 'task'),
        };
      });
      addToast(`Task "${newTask.title}" created`);
      return newTask;
    },
    [addToast, pushActivity]
  );

  const updateTask = useCallback(
    (id, data) => {
      setState((prev) => {
        const existing = prev.tasks.find((t) => t.id === id);
        if (!existing) return prev;
        const nextTasks = prev.tasks.map((t) => (t.id === id ? { ...t, ...data } : t));
        return {
          ...prev,
          tasks: nextTasks,
          projects: recalculateProjects(prev.projects, nextTasks),
          activities: pushActivity(
            prev.activities,
            `Updated task "${data.title ?? existing.title}"`,
            'task'
          ),
        };
      });
      addToast('Task updated');
    },
    [addToast, pushActivity]
  );

  const deleteTask = useCallback(
    (id) => {
      let deletedTitle = '';
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === id);
        if (!target) return prev;
        deletedTitle = target.title;
        const nextTasks = prev.tasks.filter((t) => t.id !== id);
        return {
          ...prev,
          tasks: nextTasks,
          projects: recalculateProjects(prev.projects, nextTasks),
          activities: pushActivity(prev.activities, `Removed task "${target.title}"`, 'task'),
        };
      });
      if (deletedTitle) addToast(`Task "${deletedTitle}" deleted`, 'info');
    },
    [addToast, pushActivity]
  );

  const moveTaskStatus = useCallback(
    (id, status) => {
      let moved = false;
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === id);
        if (!target || target.status === status) return prev;
        moved = true;
        const nextTasks = prev.tasks.map((t) => (t.id === id ? { ...t, status } : t));
        return {
          ...prev,
          tasks: nextTasks,
          projects: recalculateProjects(prev.projects, nextTasks),
          activities: pushActivity(prev.activities, `Moved "${target.title}" to ${status}`, 'task'),
        };
      });
      if (moved) addToast(`Status changed to ${status}`);
    },
    [addToast, pushActivity]
  );

  const reorderTasksInStatus = useCallback(
    (activeId, overId, targetStatus) => {
      setState((prev) => {
        const activeIndex = prev.tasks.findIndex((t) => t.id === activeId);
        if (activeIndex === -1) return prev;
        const activeTask = prev.tasks[activeIndex];
        const statusChanged = activeTask.status !== targetStatus;
        const updatedActive = { ...activeTask, status: targetStatus };

        const withoutActive = prev.tasks.filter((t) => t.id !== activeId);
        const overIndex = withoutActive.findIndex((t) => t.id === overId);

        let nextTasks;
        if (overIndex === -1) {
          nextTasks = [...withoutActive, updatedActive];
        } else {
          nextTasks = [
            ...withoutActive.slice(0, overIndex),
            updatedActive,
            ...withoutActive.slice(overIndex),
          ];
        }

        return {
          ...prev,
          tasks: nextTasks,
          projects: recalculateProjects(prev.projects, nextTasks),
          activities: statusChanged
            ? pushActivity(prev.activities, `Moved "${activeTask.title}" to ${targetStatus}`, 'task')
            : prev.activities,
        };
      });
    },
    [pushActivity]
  );

  // Team CRUD
  const addMember = useCallback(
    (data, assignedProjectIds = []) => {
      const newMember = {
        id: generateId('MEM'),
        name: data.name,
        email: data.email,
        role: data.role,
        avatar: data.avatar || '',
      };
      setState((prev) => {
        const updatedProjects = prev.projects.map((p) => {
          if (assignedProjectIds.includes(p.id) && !p.memberIds.includes(newMember.id)) {
            return { ...p, memberIds: [...p.memberIds, newMember.id] };
          }
          return p;
        });
        return {
          ...prev,
          members: [...prev.members, newMember],
          projects: updatedProjects,
          activities: pushActivity(prev.activities, `Added ${newMember.name} to the team`, 'team'),
        };
      });
      addToast(`${newMember.name} added to team`);
      return newMember;
    },
    [addToast, pushActivity]
  );

  const updateMember = useCallback(
    (id, data, assignedProjectIds) => {
      setState((prev) => {
        const target = prev.members.find((m) => m.id === id);
        if (!target) return prev;
        const nextMembers = prev.members.map((m) => (m.id === id ? { ...m, ...data } : m));
        const nextProjects = assignedProjectIds
          ? prev.projects.map((p) => {
              const shouldInclude = assignedProjectIds.includes(p.id);
              const currentlyIncludes = p.memberIds.includes(id);
              if (shouldInclude && !currentlyIncludes) {
                return { ...p, memberIds: [...p.memberIds, id] };
              }
              if (!shouldInclude && currentlyIncludes) {
                return { ...p, memberIds: p.memberIds.filter((mid) => mid !== id) };
              }
              return p;
            })
          : prev.projects;
        return {
          ...prev,
          members: nextMembers,
          projects: nextProjects,
          activities: pushActivity(
            prev.activities,
            `Updated profile for ${data.name ?? target.name}`,
            'team'
          ),
        };
      });
      addToast('Team member updated');
    },
    [addToast, pushActivity]
  );

  const deleteMember = useCallback(
    (id) => {
      let deletedName = '';
      setState((prev) => {
        const target = prev.members.find((m) => m.id === id);
        if (!target) return prev;
        deletedName = target.name;
        const nextMembers = prev.members.filter((m) => m.id !== id);
        const nextProjects = prev.projects.map((p) => ({
          ...p,
          memberIds: p.memberIds.filter((mid) => mid !== id),
        }));
        const nextTasks = prev.tasks.map((t) => (t.assigneeId === id ? { ...t, assigneeId: '' } : t));
        return {
          ...prev,
          members: nextMembers,
          projects: nextProjects,
          tasks: nextTasks,
          activities: pushActivity(prev.activities, `Removed ${target.name} from the team`, 'team'),
        };
      });
      if (deletedName) addToast(`${deletedName} removed`, 'info');
    },
    [addToast, pushActivity]
  );

  // Settings
  const updateProfile = useCallback(
    (profile) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...profile },
        activities: pushActivity(
          prev.activities,
          `Updated workspace profile for ${profile.name}`,
          'settings'
        ),
      }));
      addToast('Profile settings saved');
    },
    [addToast, pushActivity]
  );

  const setTheme = useCallback((theme) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const updateNotificationPrefs = useCallback(
    (prefs) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          notifications: { ...prev.settings.notifications, ...prefs },
        },
      }));
      addToast('Notification preferences updated');
    },
    [addToast]
  );

  const resetToSampleData = useCallback(() => {
    const fresh = createInitialData();
    fresh.projects = recalculateProjects(fresh.projects, fresh.tasks);
    fresh.settings.theme = state.settings.theme;
    setState(fresh);
    addToast('Sample workspace data restored', 'info');
  }, [addToast, state.settings.theme]);

  const clearAllData = useCallback(() => {
    const empty = createEmptyData();
    empty.settings.theme = state.settings.theme;
    empty.settings.name = state.settings.name;
    empty.settings.email = state.settings.email;
    empty.settings.role = state.settings.role;
    setState(empty);
    addToast('All workspace data cleared', 'info');
  }, [addToast, state.settings]);

  const alerts = useMemo(() => {
    const list = [];
    if (state.settings.notifications.overdueAlerts) {
      state.tasks
        .filter((t) => isTaskOverdue(t.dueDate, t.status))
        .forEach((t) => {
          const days = Math.abs(getDaysFromToday(t.dueDate));
          list.push({
            id: `overdue-${t.id}`,
            title: t.title,
            subtitle: `Overdue by ${days} ${days === 1 ? 'day' : 'days'}`,
            kind: 'overdue',
            targetUrl: `/projects/${t.projectId}`,
            read: state.readAlertIds.includes(`overdue-${t.id}`),
          });
        });
    }
    if (state.settings.notifications.upcomingDeadlines) {
      state.tasks
        .filter((t) => t.status !== 'Completed')
        .filter((t) => {
          const d = getDaysFromToday(t.dueDate);
          return d >= 0 && d <= 3;
        })
        .forEach((t) => {
          const d = getDaysFromToday(t.dueDate);
          list.push({
            id: `upcoming-${t.id}`,
            title: t.title,
            subtitle: d === 0 ? 'Due today' : `Due in ${d} ${d === 1 ? 'day' : 'days'}`,
            kind: 'upcoming',
            targetUrl: `/projects/${t.projectId}`,
            read: state.readAlertIds.includes(`upcoming-${t.id}`),
          });
        });
    }
    return list;
  }, [state.tasks, state.settings.notifications, state.readAlertIds]);

  const unreadAlertCount = useMemo(() => alerts.filter((a) => !a.read).length, [alerts]);

  const markAlertRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      readAlertIds: prev.readAlertIds.includes(id) ? prev.readAlertIds : [...prev.readAlertIds, id],
    }));
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      readAlertIds: Array.from(new Set([...prev.readAlertIds, ...alerts.map((a) => a.id)])),
    }));
  }, [alerts]);

  const getMemberById = useCallback(
    (id) => state.members.find((m) => m.id === id),
    [state.members]
  );

  const getProjectById = useCallback(
    (id) => state.projects.find((p) => p.id === id),
    [state.projects]
  );

  const stats = useMemo(() => {
    const totalProjects = state.projects.length;
    const totalTasks = state.tasks.length;
    const completedTasks = state.tasks.filter((t) => t.status === 'Completed').length;
    const inProgressTasks = state.tasks.filter((t) => t.status === 'In Progress').length;
    const pendingTasks = state.tasks.filter((t) => t.status === 'To Do').length;
    const overdueTasks = state.tasks.filter((t) => isTaskOverdue(t.dueDate, t.status)).length;
    const overallProgress =
      totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : totalProjects > 0
          ? Math.round(state.projects.reduce((sum, p) => sum + p.progress, 0) / totalProjects)
          : 0;

    return {
      totalProjects,
      totalTasks,
      completedTasks,
      inProgressTasks,
      pendingTasks,
      overdueTasks,
      overallProgress,
    };
  }, [state.projects, state.tasks]);

  const value = {
    projects: state.projects,
    tasks: state.tasks,
    members: state.members,
    activities: state.activities,
    settings: state.settings,
    toasts,
    alerts,
    unreadAlertCount,
    addProject,
    updateProject,
    deleteProject,
    addTask,
    updateTask,
    deleteTask,
    moveTaskStatus,
    reorderTasksInStatus,
    addMember,
    updateMember,
    deleteMember,
    updateProfile,
    toggleTheme,
    setTheme,
    updateNotificationPrefs,
    resetToSampleData,
    clearAllData,
    markAllAlertsRead,
    markAlertRead,
    addToast,
    dismissToast,
    getMemberById,
    getProjectById,
    stats,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
