# Campus Hiring Evaluation — Frontend Role

## Repository Structure

```
├── src/
│   ├── middleware/
│   │   └── logger.ts              ← Custom logging middleware (Stage 1)
│   └── priorityInbox.ts           ← Stage 1 algorithm + API fetch runner
│
├── notification-app-fe/           ← Stage 2 React app
│   ├── public/index.html
│   └── src/
│       ├── middleware/logger.ts   ← Logger (shared pattern)
│       ├── types/index.ts
│       ├── services/notificationService.ts
│       ├── utils/priority.ts
│       ├── hooks/useNotifications.ts
│       ├── components/
│       │   ├── NotificationCard.tsx
│       │   └── FilterBar.tsx
│       ├── pages/
│       │   ├── AllNotificationsPage.tsx
│       │   └── PriorityNotificationsPage.tsx
│       ├── App.tsx
│       └── index.tsx
│
└── Notification_System_Design.md  ← Stage 1 design doc
```

---

## Stage 1 — Priority Inbox Algorithm

### Run

```bash
AUTH_TOKEN=<bearer_token> npx ts-node src/priorityInbox.ts
```

### Design
See `Notification_System_Design.md` for full algorithm explanation.

**Priority Score** = `TYPE_WEIGHT × (1 / (1 + ageInSeconds))`

| Type | Weight |
|---|---|
| Placement | 3 |
| Event | 2 |
| Result | 1 |

Top-N is maintained with a **min-heap of size N** → O(M log N) over M notifications.

---

## Stage 2 — React Frontend

### Setup

```bash
cd notification-app-fe
cp .env.example .env.local
# Edit .env.local and set REACT_APP_AUTH_TOKEN=<your token>
npm install
npm start
# Opens on http://localhost:3000
```

### Features
- **All Notifications** page — full paginated list, unread badge count, mark all read
- **Priority Inbox** page — top 10 by algorithm, ranked with medals, score shown
- **Filter by type** — Placement / Event / Result / All on both pages
- **New vs Viewed** distinction — NEW badge, bold text, blue border for unread; click to mark viewed
- **Auto-refresh** every 30 seconds with live refresh button
- Loading skeletons, error alerts, empty states
- Fully responsive — mobile and desktop

### Tech Stack
- React 18 + TypeScript
- Material UI v5 (only MUI for styling)
- React Router v6
- Custom structured logging middleware (no console.log)

---

## Logging Middleware

All logging goes through `createLogger(context)`. No `console.log` anywhere.

```typescript
const log = createLogger("MyComponent");
log.info("Something happened", { count: 5 });
// → [2024-01-15T10:30:00.000Z] [INFO] [MyComponent] Something happened | {"count":5}
```

Log level controlled via `REACT_APP_LOG_LEVEL` env var (DEBUG / INFO / WARN / ERROR).
