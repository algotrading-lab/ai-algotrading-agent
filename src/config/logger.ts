export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVELS: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

export function createLogger(level: LogLevel = 'info') {
  const min = LEVELS[level];
  const log = (lvl: LogLevel, msg: string, extra?: Record<string, unknown>) => {
    if (LEVELS[lvl] < min) return;
    const line = extra ? `${msg} ${JSON.stringify(extra)}` : msg;
    const fn = lvl === 'error' ? console.error : lvl === 'warn' ? console.warn : console.log;
    fn(`[${lvl}] ${line}`);
  };
  return {
    debug: (m: string, e?: Record<string, unknown>) => log('debug', m, e),
    info: (m: string, e?: Record<string, unknown>) => log('info', m, e),
    warn: (m: string, e?: Record<string, unknown>) => log('warn', m, e),
    error: (m: string, e?: Record<string, unknown>) => log('error', m, e),
  };
}

export type Logger = ReturnType<typeof createLogger>;
