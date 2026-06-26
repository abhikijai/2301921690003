import { createLogger } from "../middleware/logger";
import { FetchParams, Notification } from "../types";

const log = createLogger("NotificationService");

const API_BASE = "http://4.224.186.213/evaluation-service";
const AUTH_TOKEN = process.env.REACT_APP_AUTH_TOKEN ?? "";

export async function fetchNotifications(
  params: FetchParams = {}
): Promise<Notification[]> {
  const url = new URL(`${API_BASE}/notifications`);
  if (params.limit) url.searchParams.set("limit", String(params.limit));
  if (params.page) url.searchParams.set("page", String(params.page));
  if (params.notification_type)
    url.searchParams.set("notification_type", params.notification_type);

  log.info("Fetching notifications", {
    url: url.toString(),
    params: JSON.stringify(params),
  });

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${AUTH_TOKEN}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    log.error("API request failed", { status: res.status, url: url.toString() });
    throw new Error(`Failed to fetch notifications: HTTP ${res.status}`);
  }

  const data: Notification[] = await res.json();
  log.info("Notifications received", { count: data.length });
  return data;
}

/** Fetch all pages up to maxPages to build a complete dataset. */
export async function fetchAllNotifications(
  maxPages = 5,
  pageSize = 50
): Promise<Notification[]> {
  log.info("Starting paginated fetch", { maxPages, pageSize });
  const all: Notification[] = [];

  for (let page = 1; page <= maxPages; page++) {
    log.debug("Fetching page", { page, pageSize });
    const batch = await fetchNotifications({ limit: pageSize, page });
    all.push(...batch);
    if (batch.length < pageSize) {
      log.info("Last page reached", { page, totalFetched: all.length });
      break;
    }
  }

  log.info("Paginated fetch complete", { total: all.length });
  return all;
}
