import React from "react";
import {
  Badge,
  Box,
  Card,
  CardContent,
  Chip,
  Typography,
} from "@mui/material";
import WorkIcon from "@mui/icons-material/Work";
import EventIcon from "@mui/icons-material/Event";
import AssessmentIcon from "@mui/icons-material/Assessment";
import { ScoredNotification } from "../types";
import { createLogger } from "../middleware/logger";

const log = createLogger("NotificationCard");

interface Props {
  notification: ScoredNotification;
  onView: (id: string) => void;
  showScore?: boolean;
}

const TYPE_META = {
  Placement: {
    color: "success" as const,
    icon: <WorkIcon fontSize="small" />,
    label: "Placement",
  },
  Event: {
    color: "primary" as const,
    icon: <EventIcon fontSize="small" />,
    label: "Event",
  },
  Result: {
    color: "warning" as const,
    icon: <AssessmentIcon fontSize="small" />,
    label: "Result",
  },
};

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const NotificationCard: React.FC<Props> = ({
  notification,
  onView,
  showScore = false,
}) => {
  const meta = TYPE_META[notification.Type] ?? TYPE_META.Result;

  const handleClick = () => {
    if (!notification.viewed) {
      log.debug("Notification viewed", { id: notification.ID });
      onView(notification.ID);
    }
  };

  return (
    <Card
      onClick={handleClick}
      sx={{
        mb: 1.5,
        cursor: notification.viewed ? "default" : "pointer",
        border: notification.viewed ? "1px solid" : "2px solid",
        borderColor: notification.viewed ? "divider" : "primary.main",
        backgroundColor: notification.viewed ? "background.paper" : "primary.50",
        transition: "all 0.2s ease",
        "&:hover": {
          boxShadow: notification.viewed ? 1 : 4,
          transform: notification.viewed ? "none" : "translateY(-1px)",
        },
        position: "relative",
      }}
      elevation={notification.viewed ? 0 : 2}
    >
      <CardContent sx={{ pb: "12px !important", pt: 1.5, px: 2 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
          gap={1}
        >
          <Box flex={1}>
            <Box display="flex" alignItems="center" gap={1} mb={0.5}>
              <Chip
                icon={meta.icon}
                label={meta.label}
                color={meta.color}
                size="small"
                variant={notification.viewed ? "outlined" : "filled"}
              />
              {!notification.viewed && (
                <Badge
                  badgeContent="NEW"
                  color="error"
                  sx={{
                    "& .MuiBadge-badge": {
                      fontSize: "0.6rem",
                      height: 16,
                      minWidth: 28,
                    },
                  }}
                />
              )}
            </Box>

            <Typography
              variant="body2"
              color={notification.viewed ? "text.secondary" : "text.primary"}
              fontWeight={notification.viewed ? 400 : 600}
              mt={0.5}
            >
              {notification.Message}
            </Typography>
          </Box>

          <Box textAlign="right" flexShrink={0}>
            <Typography variant="caption" color="text.disabled">
              {formatTimestamp(notification.Timestamp)}
            </Typography>
            {showScore && (
              <Typography
                variant="caption"
                display="block"
                color="text.disabled"
                sx={{ mt: 0.25 }}
              >
                Score: {notification.score.toFixed(4)}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default NotificationCard;
