import { Notification, NotificationType, ScoredNotification } from "../types";

export const TYPE_WEIGHT: Record<NotificationType, number> = {
  Placement: 3,
  Event: 2,
  Result: 1,
};

export function computeScore(n: Notification, nowMs = Date.now()): number {
  const ageSeconds = (nowMs - new Date(n.Timestamp).getTime()) / 1000;
  const recency = 1 / (1 + ageSeconds);
  return (TYPE_WEIGHT[n.Type] ?? 1) * recency;
}

/** Return the top-N scored notifications, sorted highest-first. */
export function getTopN(
  notifications: Notification[],
  n: number,
  viewedIds: Set<string>
): ScoredNotification[] {
  const nowMs = Date.now();
  return notifications
    .map((notif) => ({
      ...notif,
      score: computeScore(notif, nowMs),
      viewed: viewedIds.has(notif.ID),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

/** Attach viewed flag and score to a flat list for the All Notifications page. */
export function enrichNotifications(
  notifications: Notification[],
  viewedIds: Set<string>
): ScoredNotification[] {
  const nowMs = Date.now();
  return notifications.map((n) => ({
    ...n,
    score: computeScore(n, nowMs),
    viewed: viewedIds.has(n.ID),
  }));
}
