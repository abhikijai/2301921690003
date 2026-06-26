# Notification_System_Design.md — Stage 1

## Overview

This document describes the **Priority Inbox Algorithm** built for Stage 1 of the evaluation.  
The goal is to always surface the **top 10 most important unread notifications** from a live stream, efficiently.

---

## Priority Score Model

Each notification receives a single numeric **priority score** computed as:

```
score = TYPE_WEIGHT × RECENCY_SCORE
```

### Type Weight

| Type      | Weight |
|-----------|--------|
| Placement | 3      |
| Event     | 2      |
| Result    | 1      |

*Rationale*: Placement notifications are the highest-stakes (job offers, internship results). Events are actionable in the short term. Results are informational.

### Recency Score

```
recency = 1 / (1 + ageInSeconds)
```

- A notification received **right now** scores ~1.0 on recency.  
- After **1 hour** it scores ~0.000278.  
- The decay is **smooth and continuous** — no hard cutoffs.

This means a Placement notification from 2 hours ago can still outrank a Result from 30 seconds ago, but a Placement from 5 seconds ago will always dominate an older one of the same type.

---

## Data Structure: Min-Heap of Size N

### Why a Min-Heap?

To maintain the top-N elements from a stream of M notifications, a **min-heap capped at size N** is the optimal approach:

| Operation | Complexity |
|-----------|------------|
| Process one notification | O(log N) |
| Process all M notifications | O(M log N) |
| Extract top-N in sorted order | O(N log N) |

Compared to alternatives:

| Approach | Time | Space |
|----------|------|-------|
| Sort entire list | O(M log M) | O(M) |
| Naive scan for each top-k | O(M × N) | O(1) |
| **Min-heap (chosen)** | **O(M log N)** | **O(N)** |

For large M (thousands of notifications) and small N (10), the heap is significantly faster than sorting.

### How it works

1. Push the scored notification onto a min-heap.
2. If heap size exceeds N, pop the minimum (lowest-priority item).
3. The heap always contains the top-N highest-scoring items seen so far.
4. At query time, extract all N items and sort descending.

---

## Handling a Live Stream of New Notifications

When a **new notification arrives** after the initial computation:

```
addNotification(heap, newNotification, N=10)
```

1. Compute the score of the incoming notification.
2. If `heap.size < N`: push unconditionally.
3. Else if `score > heap.peek().score` (beats the current worst): pop the minimum, push the new one.
4. Otherwise: discard (it can't make the top-N).

This keeps the top-N current in **O(log N)** per new notification — constant regardless of how many total notifications have been processed.

---

## Score Staleness & Re-scoring

Because recency scores decay over time, a notification that was #1 at T=0 may drop to #5 by T=1h.  
For a production system, re-scoring should be triggered:

- **Polling**: re-score the heap every X minutes (simple, sufficient for most use cases).
- **Event-driven**: re-score on every new notification arrival (already included in `addNotification`).
- **Time-based eviction**: optionally remove items older than a threshold from the heap.

For this evaluation the heap is re-scored on each fetch cycle.

---

## API Integration

```
GET http://4.224.186.213/evaluation-service/notifications
Headers: Authorization: Bearer <token>
Query params: limit, page, notification_type
```

Pagination is handled via `limit` + `page`. All pages are fetched and merged before computing top-N, so recency comparison is always global.

---

## Logging

All operations emit structured log entries through the custom **Logging Middleware** (see `src/middleware/logger.ts`).  
No `console.log` or built-in loggers are used anywhere.

Sample log output:
```
[2024-01-15T10:30:00.123Z] [INFO] [PriorityInbox] Fetching notifications from API | {"url":"http://..."}
[2024-01-15T10:30:00.456Z] [INFO] [PriorityInbox] Notifications fetched | {"count":87}
[2024-01-15T10:30:00.457Z] [INFO] [PriorityInbox] Computing top-N priority notifications | {"total":87,"n":10}
[2024-01-15T10:30:00.458Z] [INFO] [PriorityInbox] Top-N computed | {"returned":10}
[2024-01-15T10:30:00.459Z] [INFO] [PriorityInbox] #1 | {"id":"...", "type":"Placement", "score":"2.999982", ...}
```

---

## File Structure

```
src/
  middleware/
    logger.ts           ← Custom logging middleware (no console.log)
  priorityInbox.ts      ← Stage 1 algorithm + API fetch + runner
Notification_System_Design.md
```

---

## Running Stage 1

```bash
AUTH_TOKEN=<your_bearer_token> npx ts-node src/priorityInbox.ts
```

Output will show the top 10 notifications ranked by priority score with full metadata.
