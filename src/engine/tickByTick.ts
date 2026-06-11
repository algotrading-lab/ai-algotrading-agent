import type { EntryFn, ExitFn } from '../types/market.js';
import { vars } from '../config/vars.js';
import { createLogger } from '../config/logger.js';
import { loadMarketFromFile } from '../data/csv.js';
import { isTimeToBuy, isTimeToExit } from './signals.js';

const log = createLogger('info');

/** Replay a market candle-by-candle with optional delay (legacy `tick_by_tick`). */
export async function tickByTick(
  market: string,
  entryFns: EntryFn[],
  exitFns: ExitFn[],
  opts: {
    interval?: string;
    smas?: readonly number[];
    emas?: readonly number[];
    refreshMs?: number;
    fromFile?: boolean;
  } = {},
): Promise<number> {
  const interval = opts.interval ?? vars.defaultInterval;
  const smas = opts.smas ?? vars.defaultSmas;
  const emas = opts.emas ?? vars.defaultEmas;
  const refreshMs = opts.refreshMs ?? 0;
  const window = vars.analysisWindow;

  log.info(`[Market analysis]: ${market}`);
  const data = loadMarketFromFile(market, interval);

  let inPosition = false;
  let buyPrice = 0;
  let highPrice = 0;
  let total = 0;

  for (let i = 0; i < data.length - window; i++) {
    const t0 = Date.now();
    const slice = data.slice(i, i + window);
    const execIdx = i + window - 1;

    if (!inPosition) {
      if (isTimeToBuy(slice, entryFns, { smas, emas })) {
        buyPrice = data[execIdx]!.Ask;
        highPrice = buyPrice;
        inPosition = exitFns.length > 0;
        log.info(`${data[execIdx]!.time} [BUY] @ ${buyPrice}`);
      }
    } else {
      const last = data[execIdx]!.Last;
      if (last > highPrice) highPrice = last;

      if (
        isTimeToExit(slice, exitFns, {
          smas,
          emas,
          boughtAt: buyPrice,
          maxPrice: highPrice,
        })
      ) {
        const sell = data[execIdx]!.Bid;
        total += Math.round(((sell - buyPrice) / buyPrice) * 10000) / 100;
        inPosition = false;
        log.info(`${data[execIdx]!.time} [SELL] @ ${sell}`);
        log.info(`[P&L] > ${total}%`);
      }
    }

    if (refreshMs > 0) {
      const elapsed = Date.now() - t0;
      if (refreshMs - elapsed > 0) await sleep(refreshMs - elapsed);
    }
  }

  return total;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
