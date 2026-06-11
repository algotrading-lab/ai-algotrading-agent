import type { EntryFn, ExitFn } from '../types/market.js';
import { createLogger } from '../config/logger.js';

const log = createLogger('info');

export type RealtimeOpts = {
  entryFns: EntryFn[];
  exitFns?: ExitFn[];
  simulation?: boolean;
  refreshSec?: number;
};

/**
 * Realtime mode stub — wire exchange WebSocket feeds here for live alerts.
 * Legacy Python used Binance/Bittrex; TypeScript edition starts in simulation.
 */
export async function realtime(opts: RealtimeOpts): Promise<void> {
  const { entryFns, exitFns = [], simulation = true, refreshSec = 10 } = opts;
  log.info('Realtime mode', { simulation, strategies: entryFns.length, refreshSec });
  log.warn(
    'Live exchange feeds are not wired in v2 — use backtest/tickByTick with CSV data or extend realtime.ts',
  );
  void exitFns;
}
