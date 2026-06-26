import React, { useEffect } from "react";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";
import {
  AppBar,
  Badge,
  Box,
  CssBaseline,
  Container,
  Tab,
  Tabs,
  ThemeProvider,
  Toolbar,
  Typography,
  createTheme,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StarIcon from "@mui/icons-material/Star";
import AllNotificationsPage from "./pages/AllNotificationsPage";
import PriorityNotificationsPage from "./pages/PriorityNotificationsPage";
import { useNotifications } from "./hooks/useNotifications";
import { createLogger } from "./middleware/logger";

const log = createLogger("App");

// ─── MUI Theme ────────────────────────────────────────────────────────────────

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#1976d2" },
    background: { default: "#f4f6f8" },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica Neue", sans-serif',
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6 },
      },
    },
  },
});

// ─── Navigation ───────────────────────────────────────────────────────────────

function NavTabs({ unreadCount }: { unreadCount: number }) {
  const location = useLocation();
  const currentTab = location.pathname === "/priority" ? "/priority" : "/";

  return (
    <Tabs
      value={currentTab}
      textColor="inherit"
      indicatorColor="secondary"
      sx={{ "& .MuiTab-root": { textTransform: "none", fontWeight: 600, minWidth: 0 } }}
    >
      <Tab
        value="/"
        label={
          <Badge badgeContent={unreadCount > 99 ? "99+" : unreadCount} color="error" max={999}>
            <Box display="flex" alignItems="center" gap={0.75} pr={unreadCount > 0 ? 1.5 : 0}>
              <NotificationsIcon fontSize="small" />
              <span>All</span>
            </Box>
          </Badge>
        }
        component={Link}
        to="/"
      />
      <Tab
        value="/priority"
        label={
          <Box display="flex" alignItems="center" gap={0.75}>
            <StarIcon fontSize="small" />
            <span>Priority</span>
          </Box>
        }
        component={Link}
        to="/priority"
      />
    </Tabs>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────

function AppShell() {
  const { unreadCount } = useNotifications();

  useEffect(() => {
    log.info("App shell mounted");
  }, []);

  return (
    <Box minHeight="100vh" bgcolor="background.default">
      <AppBar position="sticky" elevation={1}>
        <Toolbar sx={{ gap: 2 }}>
          <NotificationsIcon />
          <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>
            Notifications
          </Typography>
          <NavTabs unreadCount={unreadCount} />
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: { xs: 2, md: 4 }, px: { xs: 2, md: 3 } }}>
        <Routes>
          <Route path="/" element={<AllNotificationsPage />} />
          <Route path="/priority" element={<PriorityNotificationsPage />} />
        </Routes>
      </Container>
    </Box>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
