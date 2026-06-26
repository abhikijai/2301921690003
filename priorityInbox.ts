/**
 * Stage 1 — Priority Inbox Algorithm
 *
 * Finds the top-N most important unread notifications efficiently.
 * No DB, no UI — pure algorithm + API fetch.
 *
 * Priority Score = TYPE_WEIGHT * RECENCY_SCORE
 *   TYPE_WEIGHT  : Placement=3, Event=2, Result=1
 *   RECENCY_SCORE: 1 / (1 + ageInSeconds)  → newer items score higher
 *
 * Maintaining top-N as new notifications arrive:
 *   We keep a min-heap of size N. For each incoming notification we compute
 *   its score and push it; if the heap grows beyond N we pop the minimum.
 *   This gives O(M log N) over M total notifications — optimal for streaming.
 */

import { createLogger } from "./middleware/logger";

const log = createLogger("PriorityInbox");

// ─── Types ────────────────────────────────────────────────────────────────────

export type NotificationType = "Placement" | "Event" | "Result";

export interface Notification {
  ID: string;
  Type: NotificationType;
  Message: string;
  Timestamp: string; // ISO-8601
}

export interface ScoredNotification extends Notification {
  score: number;
}

// ─── Config ───────────────────────────────────────────────────────────────────

const API_BASE = "http://4.224.186.213/evaluation-service";
const TOP_N = 10;

const TYPE_WEIGHT: Record<NotificationType, number> = {
  Placement: 3,
  Event: 2,
  Result: 1,
};

// ─── Scoring ──────────────────────────────────────────────────────────────────

function recencyScore(timestamp: string, nowMs: number): number {
  const ageSeconds = (nowMs - new Date(timestamp).getTime()) / 1000;
  // Smooth decay: newer → closer to 1, older → approaching 0
  return 1 / (1 + ageSeconds);
}

export function computeScore(
  notification: Notification,
  nowMs: number = Date.now()
): number {
  const weight = TYPE_WEIGHT[notification.Type] ?? 1;
  return weight * recencyScore(notification.Timestamp, nowMs);
}

// ─── Min-Heap (keyed on score) ────────────────────────────────────────────────
// A small generic min-heap so we maintain top-N in O(log N) per insertion.

class MinHeap<T extends { score: number }> {
  private data: T[] = [];

  get size(): number {
    return this.data.length;
  }

  peek(): T | undefined {
    return this.data[0];
  }

  push(item: T): void {
    this.data.push(item);
    this.bubbleUp(this.data.length - 1);
  }

  pop(): T | undefined {
    if (this.data.length === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  toSortedDesc(): T[] {
    return [...this.data].sort((a, b) => b.score - a.score);
  }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.data[parent].score <= this.data[i].score) break;
      [this.data[parent], this.data[i]] = [this.data[i], this.data[parent]];
      i = parent;
    }
  }

  private sinkDown(i: number): void {
    const n = this.data.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && this.data[l].score < this.data[smallest].score) smallest = l;
      if (r < n && this.data[r].score < this.data[smallest].score) smallest = r;
      if (smallest === i) break;
      [this.data[smallest], this.data[i]] = [this.data[i], this.data[smallest]];
      i = smallest;
    }
  }
}

// ─── Core Algorithm ───────────────────────────────────────────────────────────

/**
 * Given a stream of notifications, return the top-N by priority score.
 * Call this once per batch; call addNotification() for incremental updates.
 */
export function getTopN(
  notifications: Notification[],
  n: number = TOP_N
): ScoredNotification[] {
  log.info("Computing top-N priority notifications", {
    total: notifications.length,
    n,
  });

  const heap = new MinHeap<ScoredNotification>();
  const nowMs = Date.now();

  for (const notif of notifications) {
    const score = computeScore(notif, nowMs);
    const scored: ScoredNotification = { ...notif, score };

    if (heap.size < n) {
      heap.push(scored);
    } else if (heap.peek() && score > heap.peek()!.score) {
      heap.pop();
      heap.push(scored);
    }
  }

  const result = heap.toSortedDesc();
  log.info("Top-N computed", { returned: result.length });
  return result;
}

/**
 * Incremental update: given a live heap and a single new notification,
 * maintain the top-N in-place.  O(log N).
 */
export function addNotification(
  heap: MinHeap<ScoredNotification>,
  notification: Notification,
  n: number = TOP_N
): void {
  const nowMs = Date.now();
  const score = computeScore(notification, nowMs);
  const scored: ScoredNotification = { ...notification, score };

  log.debug("Adding notification to live heap", {
    id: notification.ID,
    type: notification.Type,
    score: score.toFixed(6),
  });

  if (heap.size < n) {
    heap.push(scored);
  } else if (heap.peek() && score > heap.peek()!.score) {
    heap.pop();
    heap.push(scored);
  }
}

// Export heap class so callers can hold a persistent heap for live updates
export { MinHeap };

// ─── API Fetch ────────────────────────────────────────────────────────────────

export async function fetchNotifications(
  token: string,
  params: { limit?: number; page?: number; notification_type?: string } = {}
): Promise<Notification[]> {
  const url = new URL(`${API_BASE}/notifications`);
  if (params.limit) url.searchParams.set("limit", String(params.limit));
  if (params.page) url.searchParams.set("page", String(params.page));
  if (params.notification_type)
    url.searchParams.set("notification_type", params.notification_type);

  log.info("Fetching notifications from API", { url: url.toString() });

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    log.error("API request failed", { status: res.status });
    throw new Error(`API error: ${res.status}`);
  }

  const data: Notification[] = await res.json();
  log.info("Notifications fetched", { count: data.length });
  return data;
}

// ─── Entry Point (Stage 1 runner) ─────────────────────────────────────────────

async function main(): Promise<void> {
  const token = process.env.AUTH_TOKEN;
  if (!token) {
    log.error("AUTH_TOKEN env variable not set");
    process.exit(1);
  }

  log.info("Stage 1 — Priority Inbox starting");

  const notifications = await fetchNotifications(token, { limit: 100, page: 1 });
  const top10 = getTopN(notifications, TOP_N);

  log.info("=== TOP 10 PRIORITY NOTIFICATIONS ===");
  top10.forEach((n, i) => {
    log.info(`#${i + 1}`, {
      id: n.ID,
      type: n.Type,
      score: n.score.toFixed(6),
      message: n.Message,
      timestamp: n.Timestamp,
    });
  });
}

main().catch((err) => {
  log.error("Unhandled error in Stage 1 runner", { error: String(err) });
  process.exit(1);
});
