// ─── Notification domain types ────────────────────────────────────────────────

export type NotificationType = "Placement" | "Event" | "Result";

export interface Notification {
  ID: string;
  Type: NotificationType;
  Message: string;
  Timestamp: string; // ISO-8601
}

export interface ScoredNotification extends Notification {
  score: number;
  viewed: boolean;
}

// ─── API query params ─────────────────────────────────────────────────────────

export interface FetchParams {
  limit?: number;
  page?: number;
  notification_type?: NotificationType | "";
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export type FilterType = NotificationType | "All";
