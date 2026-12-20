# Deployment Guide — To Do Cloud

No cloud accounts, signups, or external databases are needed. Choose one of the options below.

## Option 1: Local Node.js (fastest)

```bash
cd todo-web
yarn install
yarn build
yarn start
# http://localhost:3000
```

## Option 2: Docker (recommended for sharing)

```bash
cd todo-web
docker compose up -d --build
# http://localhost:3000
```

Stop it with `docker compose down`.

## Option 3: Any VPS / Home Server

Copy the project folder to the server (rsync/git), then either:

```bash
# Directly with Node
yarn install && yarn build && yarn start

# Or with Docker
docker compose up -d --build
```

To keep it running after logout, use `nohup`, `pm2`, or a systemd unit:

```bash
npm i -g pm2
yarn build
pm2 start "yarn start" --name todo-cloud
pm2 save
```

## Option 4: Static Hosting (Vercel/Netlify/GitHub Pages)

The app is a static Next.js export-compatible SPA-like build and stores data client-side.
For Vercel:

```bash
npm i -g vercel
vercel --prod
```

No environment variables are required.

## Verifying a Deployment

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000
# expect: 200

curl -s http://localhost:3000 | grep "<title>"
# expect: <title>To Do Cloud - Task Management</title>
```

## Due-Date Notifications (Web Push)

Docker Compose runs two services from the same image:

- `todo-app` — Next.js + API (port 3000)
- `reminder-worker` — checks SQLite every 30s and sends Web Push for due tasks

Both mount the `todo-data` volume, which holds `todo.db` and `vapid.json`.
To enable notifications, open **Settings → Enable notifications** in the browser.

Configuration (optional environment variables):

| Variable | Default | Purpose |
|----------|---------|---------|
| `TODO_DATA_DIR` | `./data` | Directory for DB + VAPID keys |
| `VAPID_SUBJECT` | `mailto:admin@localhost` | Contact in VAPID JWT |
| `WORKER_INTERVAL_MS` | `30000` | How often the worker checks due tasks |

**HTTPS is required for push on non-localhost hosts.** Terminate TLS with a reverse proxy, e.g.:

```nginx
server {
  listen 443 ssl;
  server_name todo.example.com;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
  }
}
```

On iPhone/iPad, the PWA must be installed to the Home Screen before notifications work.

## Data & Backups

- Tasks/lists are stored in SQLite (`data/todo.db`, or the `todo-data` Docker volume).
- Back up with Settings → Export JSON, or copy `todo.db` while the app is stopped.
- Push subscriptions live in the `subscriptions` table and are cleaned up automatically
  when the push service reports them expired.

## Updating

```bash
git pull
yarn install        # if dependencies changed
docker compose up -d --build   # rebuild if using Docker
```

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Build fails `next: not found` | `yarn install` first |
| Docker: cannot connect to daemon | Start Docker Desktop |
| Port already allocated | Change the host port in `docker-compose.yml` (`"3001:3000"`) |
| Port 3000 busy outside Docker | `yarn start -p 3001` |
