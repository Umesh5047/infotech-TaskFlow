# TaskFlow — Project Management Dashboard

TaskFlow is a modern, responsive, frontend-only SaaS project management dashboard built with **React (JavaScript ES6+ / JSX)**, Tailwind CSS, React Router, Recharts, Lucide Icons, and `@dnd-kit`. All state persists automatically in the browser via `localStorage` with zero backend required.

All frontend source code is cleanly isolated inside `frontend/` so any future backend service can live separately at the root without mixing files.

## Folder Structure

```text
TaskFlow/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/images/        # Team member portrait assets
│   │   ├── components/           # Sidebar, Navbar, StatCard, ProjectCard, TaskCard, Modal, Notification, Avatar, etc. (.jsx)
│   │   ├── context/              # AppContext.jsx (shared state + LocalStorage persistence)
│   │   ├── data/                 # initialData.js (5 projects, 16 tasks, 5 team members)
│   │   ├── hooks/                # Custom hooks directory
│   │   ├── pages/                # Dashboard, Projects, ProjectDetails, Tasks, KanbanBoard, Calendar, TeamMembers, Settings (.jsx)
│   │   ├── styles/               # global.css, dashboard.css, components.css
│   │   ├── utils/                # dateUtils.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── jsconfig.json
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── README.md
└── vercel.json
```

## Key Features

- **Executive Dashboard**: Real-time KPI summary (Total Projects, Total Tasks, Completed, In Progress, Pending, Overdue), overall completion bar, interactive Recharts bar & donut charts, upcoming deadlines, and recent activity feed.
- **Project Management**: Full CRUD lifecycle, search, status/priority filters, grid & table views, automatic progress calculation derived from linked tasks, and detailed project pages (`/projects/:id`).
- **Task Management**: Create, edit, delete, search, sort, and filter tasks by status, priority, or project with inline status updates.
- **Interactive Kanban Board**: Three-column board (`To Do`, `In Progress`, `Completed`) with smooth `@dnd-kit` drag-and-drop, keyboard sorting, column counters, filters, and quick task creation.
- **Deadline Calendar**: Monthly calendar grid displaying task and project deadlines, overdue highlights, selected-date inspector, and quick month navigation.
- **Team Members Directory**: Manage member profiles, roles, email links, workload summaries, and project assignments.
- **Workspace Settings**: Editable user profile, Light & Dark theme switcher, deadline/toast notification preferences, and sample-data restore / clear-all controls with confirmation dialogs.
- **Global Search & Alerts**: Instant header search across projects, tasks, and team members, plus a live deadline alert menu for overdue and upcoming items.

## Local Development (Frontend Directory)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Production Build

From `frontend/`:

```bash
npm run build
```

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in Vercel and set **Root Directory** to `frontend`.
3. Keep the Vite defaults (`Build Command: npm run build`, `Output Directory: dist`).
4. `frontend/vercel.json` handles SPA route rewrites for React Router automatically.
5. Click **Deploy**.
