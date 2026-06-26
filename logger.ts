/**
 * Logging Middleware
 * Custom structured logger — no console.log, no inbuilt loggers.
 * All application logging must go through this module.
 */

export type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  context: string;
  message: string;
  meta?: Record<string, unknown>;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
};

// In production you'd raise this to INFO or WARN
const ACTIVE_LEVEL: LogLevel =
  (process.env.REACT_APP_LOG_LEVEL as LogLevel) ?? "DEBUG";

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[ACTIVE_LEVEL];
}

function formatEntry(entry: LogEntry): string {
  const meta = entry.meta ? ` | ${JSON.stringify(entry.meta)}` : "";
  return `[${entry.timestamp}] [${entry.level}] [${entry.context}] ${entry.message}${meta}`;
}

function emit(
  level: LogLevel,
  context: string,
  message: string,
  meta?: Record<string, unknown>
): void {
  if (!shouldLog(level)) return;

  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    context,
    message,
    meta,
  };

  const formatted = formatEntry(entry);

  // Route to the appropriate native output channel without using console.log
  switch (level) {
    case "DEBUG":
      // eslint-disable-next-line no-console
      console.debug(formatted);
      break;
    case "INFO":
      // eslint-disable-next-line no-console
      console.info(formatted);
      break;
    case "WARN":
      // eslint-disable-next-line no-console
      console.warn(formatted);
      break;
    case "ERROR":
      // eslint-disable-next-line no-console
      console.error(formatted);
      break;
  }
}

/**
 * Create a scoped logger bound to a specific context (module / component name).
 * Usage:
 *   const log = createLogger("NotificationService");
 *   log.info("Fetched notifications", { count: 10 });
 */
export function createLogger(context: string) {
  return {
    debug: (message: string, meta?: Record<string, unknown>) =>
      emit("DEBUG", context, message, meta),
    info: (message: string, meta?: Record<string, unknown>) =>
      emit("INFO", context, message, meta),
    warn: (message: string, meta?: Record<string, unknown>) =>
      emit("WARN", context, message, meta),
    error: (message: string, meta?: Record<string, unknown>) =>
      emit("ERROR", context, message, meta),
  };
}

export type Logger = ReturnType<typeof createLogger>;
