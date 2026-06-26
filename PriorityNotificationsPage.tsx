import React, { useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Skeleton,
  Tooltip,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import NotificationCard from "../components/NotificationCard";
import FilterBar from "../components/FilterBar";
import { useNotifications } from "../hooks/useNotifications";
import { createLogger } from "../middleware/logger";

const log = createLogger("PriorityNotificationsPage");

const PriorityNotificationsPage: React.FC = () => {
  const {
    priorityNotifications,
    loading,
    error,
    filterType,
    setFilterType,
    markAsViewed,
    refresh,
  } = useNotifications();

  useEffect(() => {
    log.info("PriorityNotificationsPage mounted");
    return () => log.info("PriorityNotificationsPage unmounted");
  }, []);

  return (
    <Box>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        flexWrap="wrap"
        gap={1}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="h5" fontWeight={700}>
            Priority Inbox
          </Typography>
          <Tooltip
            title="Top 10 notifications ranked by type weight × recency. Placement > Event > Result."
            arrow
          >
            <InfoOutlinedIcon fontSize="small" color="action" sx={{ cursor: "help" }} />
          </Tooltip>
        </Box>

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

      <Divider sx={{ mb: 2 }} />

      <FilterBar value={filterType} onChange={setFilterType} />

      {/* Loading skeletons */}
      {loading && priorityNotifications.length === 0 && (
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
      {loading && priorityNotifications.length > 0 && (
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <CircularProgress size={14} />
          <Typography variant="caption" color="text.secondary">
            Refreshing…
          </Typography>
        </Box>
      )}

      {/* Empty state */}
      {!loading && !error && priorityNotifications.length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography color="text.secondary">
            No priority notifications
            {filterType !== "All" ? ` for type "${filterType}"` : ""}.
          </Typography>
        </Box>
      )}

      {/* Priority list with rank indicators */}
      {priorityNotifications.map((n, index) => (
        <Box key={n.ID} display="flex" alignItems="flex-start" gap={1.5}>
          <Box
            sx={{
              mt: 1.5,
              minWidth: 28,
              height: 28,
              borderRadius: "50%",
              backgroundColor:
                index === 0
                  ? "warning.main"
                  : index === 1
                  ? "grey.400"
                  : index === 2
                  ? "#cd7f32"
                  : "primary.light",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Typography
              variant="caption"
              fontWeight={700}
              color="white"
              sx={{ lineHeight: 1 }}
            >
              {index + 1}
            </Typography>
          </Box>
          <Box flex={1}>
            <NotificationCard notification={n} onView={markAsViewed} showScore />
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export default PriorityNotificationsPage;
