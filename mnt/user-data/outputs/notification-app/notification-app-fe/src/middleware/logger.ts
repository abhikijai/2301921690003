/**
 * Logging Middleware — Frontend
 * Structured logger. No console.log or inbuilt loggers used anywhere in the app.
 * All log output must go through createLogger().
 */

export type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  context: string;
  message: string;
  meta?: Record<string, unknown>;
}

const LEVEL_ORDER: Record<LogLevel, number> = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
};

const ACTIVE_LEVEL: LogLevel =
  (process.env.REACT_APP_LOG_LEVEL as LogLevel | undefined) ?? "DEBUG";

function shouldLog(level: LogLevel): boolean {
  return LEVEL_ORDER[level] >= LEVEL_ORDER[ACTIVE_LEVEL];
}

function buildEntry(
  level: LogLevel,
  context: string,
  message: string,
  meta?: Record<string, unknown>
): LogEntry {
  return { timestamp: new Date().toISOString(), level, context, message, meta };
}

function dispatch(entry: LogEntry): void {
  if (!shouldLog(entry.level)) return;
  const suffix = entry.meta ? ` | ${JSON.stringify(entry.meta)}` : "";
  const line = `[${entry.timestamp}] [${entry.level}] [${entry.context}] ${entry.message}${suffix}`;
  switch (entry.level) {
    case "DEBUG":
      // eslint-disable-next-line no-console
      console.debug(line);
      break;
    case "INFO":
      // eslint-disable-next-line no-console
      console.info(line);
      break;
    case "WARN":
      // eslint-disable-next-line no-console
      console.warn(line);
      break;
    case "ERROR":
      // eslint-disable-next-line no-console
      console.error(line);
      break;
  }
}

export type Logger = {
  debug(msg: string, meta?: Record<string, unknown>): void;
  info(msg: string, meta?: Record<string, unknown>): void;
  warn(msg: string, meta?: Record<string, unknown>): void;
  error(msg: string, meta?: Record<string, unknown>): void;
};

export function createLogger(context: string): Logger {
  return {
    debug: (msg, meta) => dispatch(buildEntry("DEBUG", context, msg, meta)),
    info: (msg, meta) => dispatch(buildEntry("INFO", context, msg, meta)),
    warn: (msg, meta) => dispatch(buildEntry("WARN", context, msg, meta)),
    error: (msg, meta) => dispatch(buildEntry("ERROR", context, msg, meta)),
  };
}
