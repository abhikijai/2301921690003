import { useCallback, useEffect, useRef, useState } from "react";
import { createLogger } from "../middleware/logger";
import { fetchAllNotifications } from "../services/notificationService";
import { Notification, ScoredNotification, FilterType } from "../types";
import { enrichNotifications, getTopN } from "../utils/priority";

const log = createLogger("useNotifications");

const TOP_N = 10;
const POLL_INTERVAL_MS = 30_000; // re-fetch every 30 s

interface UseNotificationsReturn {
  allNotifications: ScoredNotification[];
  priorityNotifications: ScoredNotification[];
  loading: boolean;
  error: string | null;
  filterType: FilterType;
  setFilterType: (type: FilterType) => void;
  markAsViewed: (id: string) => void;
  markAllAsViewed: () => void;
  refresh: () => void;
  unreadCount: number;
}

export function useNotifications(): UseNotificationsReturn {
  const [rawNotifications, setRawNotifications] = useState<Notification[]>([]);
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<FilterType>("All");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    log.info("Loading notifications");
    setError(null);
    try {
      const data = await fetchAllNotifications();
      setRawNotifications(data);
      log.info("Notification state updated", { count: data.length });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      log.error("Failed to load notifications", { error: msg });
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load + polling
  useEffect(() => {
    log.info("Mounting useNotifications hook, starting poll", {
      intervalMs: POLL_INTERVAL_MS,
    });
    load();
    intervalRef.current = setInterval(load, POLL_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      log.info("Unmounting useNotifications hook, poll stopped");
    };
  }, [load]);

  const markAsViewed = useCallback((id: string) => {
    log.debug("Marking notification as viewed", { id });
    setViewedIds((prev) => new Set([...prev, id]));
  }, []);

  const markAllAsViewed = useCallback(() => {
    log.info("Marking all notifications as viewed");
    setViewedIds((prev) => {
      const updated = new Set(prev);
      rawNotifications.forEach((n) => updated.add(n.ID));
      return updated;
    });
  }, [rawNotifications]);

  // Derived: all notifications enriched with viewed + score
  const allNotifications: ScoredNotification[] = enrichNotifications(
    filterType === "All"
      ? rawNotifications
      : rawNotifications.filter((n) => n.Type === filterType),
    viewedIds
  );

  // Derived: top-N by priority, filtered by type
  const priorityNotifications: ScoredNotification[] = getTopN(
    filterType === "All"
      ? rawNotifications
      : rawNotifications.filter((n) => n.Type === filterType),
    TOP_N,
    viewedIds
  );

  const unreadCount = rawNotifications.filter((n) => !viewedIds.has(n.ID)).length;

  const handleFilterType = useCallback(
    (type: FilterType) => {
      log.info("Filter type changed", { from: filterType, to: type });
      setFilterType(type);
    },
    [filterType]
  );

  return {
    allNotifications,
    priorityNotifications,
    loading,
    error,
    filterType,
    setFilterType: handleFilterType,
    markAsViewed,
    markAllAsViewed,
    refresh: load,
    unreadCount,
  };
}
