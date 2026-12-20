# To Do Cloud — Task Management Web App

A task management Progressive Web App built with Next.js 14, TypeScript, and Tailwind CSS.
No accounts and no cloud signups — data is stored in a **self-hosted SQLite database** on your machine, and due-date reminders are delivered by a background Web Push worker.

## Features

- Create, edit, complete, and delete tasks
- Priorities (1–5) and due dates (overdue highlighted in red)
- Multiple task lists (Personal, Work) with color dots
- Sort by priority / due date / created date, plus active/completed counts
- **Due-date push notifications** via Web Push (works with the app closed)
- Installable PWA with offline caching (service worker + manifest)
- Responsive UI: desktop sidebar switches to a 5-item bottom navigation on phones;
  task form and cards adapt to small screens with 40px+ touch targets
- SQLite database stored on your own machine — no accounts, no cloud signups

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Icons | lucide-react |
| Data | SQLite on the server (better-sqlite3) |
| Notifications | Web Push (VAPID + background worker) |
| Packaging | Docker (app + reminder worker) |

## Project Structure

```
todo-web/
├── src/
│   ├── app/
│   │   ├── layout.tsx        # Root layout, metadata, PWA manifest link
│   │   ├── page.tsx          # Dashboard (sidebar + task list)
│   │   └── globals.css       # Tailwind + theme tokens
│   ├── components/
│   │   ├── task-list/
│   │   │   ├── TaskList.tsx  # List selector, sorting, filters, empty states
│   │   │   └── TaskCard.tsx  # Task card (priority badge, due date, actions)
│   │   ├── task-editor/
│   │   │   └── TaskForm.tsx  # Create/edit modal form
│   │   └── ui/
│   │       └── Sidebar.tsx   # Navigation
│   ├── hooks/
│   │   └── useTasks.ts       # CRUD via /api (server-side SQLite)
│   ├── lib/
│   │   ├── supabase.ts       # Local stub (kept for compatibility)
│   │   ├── mock-supabase.ts  # In-memory mock client
│   │   └── utils.ts          # cn() class merge helper
│   └── types/
│       └── todo.ts           # TodoItem, TaskList, Category types
│   ├── app/api/
│   │   ├── data/route.ts     # GET tasks + lists
│   │   ├── tasks/route.ts    # POST / PATCH / DELETE tasks
│   │   ├── lists/route.ts    # POST lists
│   │   ├── vapid/route.ts    # GET VAPID public key
│   │   └── subscribe/route.ts# Store push subscription
│   ├── lib/
│   │   ├── db.ts             # SQLite schema + access (server-only)
│   │   └── vapid.ts          # VAPID key management (server-only)
├── worker.js                 # Due-date reminder worker (Web Push sender)
├── public/
│   ├── manifest.json         # PWA manifest
│   └── sw.js                 # Service worker (offline cache + push)
├── Dockerfile                # Production image
├── docker-compose.yml        # One-command deployment
└── package.json
```

## Routes

| Route | Page |
|-------|------|
| `/` | Dashboard: task list, + button (create), click card to edit, click circle/status area to toggle complete, trash icon to delete |
| `/categories` | Lists shown as categories with task counts |
| `/calendar` | Tasks grouped by due date |
| `/settings` | Storage info, JSON export, clear data |
| `/sync` | Offline/PWA status information |

## Run Locally (Node.js)

Requirements: Node.js 18+

```bash
cd todo-web
yarn install
yarn dev
# Open http://localhost:3000
```

Production mode (two processes — app and reminder worker):

```bash
yarn build
yarn start            # terminal 1
node worker.js        # terminal 2 — sends due-date push notifications
```

The app and worker share `data/todo.db` and `data/vapid.json` (created automatically).
In Docker both run for you via `docker compose`.

## Deploy with Docker

One command:

```bash
cd todo-web
docker compose up -d --build
# Open http://localhost:3000
```

Useful commands:

```bash
docker compose ps          # check container status
docker compose logs -f     # follow logs
docker compose down        # stop and remove container
```

This starts two containers:

| Service | Role |
|---------|------|
| `todo-app` | Next.js app + API on port 3000 |
| `reminder-worker` | Checks the database every 30s and sends Web Push for due tasks |

Both share the named volume `todo-data` (SQLite DB + VAPID keys), so data survives rebuilds.
No database container, no environment variables, and no cloud accounts are required.

## Due-Date Notifications

1. Open **Settings** → **Enable notifications** and allow the browser prompt.
2. Create a task with a due date (past dates notify within ~30s).
3. The worker sends a Web Push; you get a notification even if the tab is closed.

Requirements and caveats:
- Push requires a **secure context**: `localhost` works; remote hosts need HTTPS (see DEPLOYMENT.md).
- On iPhone/iPad, first install the app to the Home Screen (Share → Add to Home Screen); Safari tabs cannot receive push.
- Notifications are one-shot per due date. Editing the due date resets the reminder.
- Expired subscriptions (410/404) are removed automatically by the worker.

## Data Model

```ts
interface TodoItem {
  id: string
  userId: string
  listId: string
  title: string
  description?: string
  status: 'active' | 'completed'
  priority: 1 | 2 | 3 | 4 | 5
  dueDate?: string       // ISO 8601
  createdAt: string
  updatedAt: string
}

interface TaskList {
  id: string
  userId: string
  name: string
  color: string          // hex, e.g. #1976D2
  position: number
  createdAt: string
}
```

Data is persisted in SQLite at `data/todo.db` (Docker: the `todo-data` volume). The
`tasks.reminder_sent` flag ensures each due date notifies once; changing a task's due date
resets it.

## PWA Installation

1. Deploy or run the app over localhost/HTTPS.
2. Open it in Chrome/Edge/Safari.
3. Use "Install app" / "Add to Home Screen".
4. The service worker (`public/sw.js`) caches static assets for offline use.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `next: not found` | Run `yarn install` before `yarn build` |
| Port 3000/3100 in use | `yarn start -p 3001` or stop the conflicting process |
| Docker daemon not running | Start Docker Desktop (`open -a Docker`) |
| `Cannot find module 'tailwindcss-animate'` | `yarn install` (package is listed in dependencies) |
| Blank task list | Check `docker compose logs todo-app`; ensure the `todo-data` volume is mounted |
| Notifications never arrive | Enable them in Settings; on remote hosts use HTTPS; verify worker logs |
| `invalid ELF header` (better-sqlite3) | Ensure `.dockerignore` excludes `node_modules`, then rebuild |

## Deployment Checklist

- [x] `yarn build` passes
- [x] `yarn start` serves HTTP 200 with correct `<title>`
- [x] `docker compose up -d --build` serves HTTP 200 on port 3000
- [ ] (Optional) Add a real backend for cross-device sync

## License

MIT
