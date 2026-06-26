import React, { useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Skeleton,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import NotificationCard from "../components/NotificationCard";
import FilterBar from "../components/FilterBar";
import { useNotifications } from "../hooks/useNotifications";
import { createLogger } from "../middleware/logger";

const log = createLogger("AllNotificationsPage");

const AllNotificationsPage: React.FC = () => {
  const {
    allNotifications,
    loading,
    error,
    filterType,
    setFilterType,
    markAsViewed,
    markAllAsViewed,
    refresh,
    unreadCount,
  } = useNotifications();

  useEffect(() => {
    log.info("AllNotificationsPage mounted");
    return () => log.info("AllNotificationsPage unmounted");
  }, []);

  return (
    <Box>
      {/* Header row */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        flexWrap="wrap"
        gap={1}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            All Notifications
          </Typography>
          {unreadCount > 0 && (
            <Typography variant="caption" color="primary.main" fontWeight={600}>
              {unreadCount} unread
            </Typography>
          )}
        </Box>

        <Box display="flex" gap={1} flexWrap="wrap">
          <Button
            size="small"
            variant="outlined"
            startIcon={<DoneAllIcon />}
            onClick={markAllAsViewed}
            disabled={unreadCount === 0}
          >
            Mark all read
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={refresh}
            disabled={loading}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <FilterBar value={filterType} onChange={setFilterType} />

      {/* Loading skeletons */}
      {loading && allNotifications.length === 0 && (
        <Box>
          {[...Array(5)].map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={80}
              sx={{ mb: 1.5, borderRadius: 2 }}
            />
          ))}
        </Box>
      )}

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error} — check your AUTH_TOKEN and network.
        </Alert>
      )}

      {/* Refreshing indicator */}
      {loading && allNotifications.length > 0 && (
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <CircularProgress size={14} />
          <Typography variant="caption" color="text.secondary">
            Refreshing…
          </Typography>
        </Box>
      )}

      {/* Empty state */}
      {!loading && !error && allNotifications.length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography color="text.secondary">
            No notifications found
            {filterType !== "All" ? ` for type "${filterType}"` : ""}.
          </Typography>
        </Box>
      )}

      {/* Notification list */}
      {allNotifications.map((n) => (
        <NotificationCard key={n.ID} notification={n} onView={markAsViewed} />
      ))}
    </Box>
  );
};

export default AllNotificationsPage;
