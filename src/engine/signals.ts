import type { EntryFn, ExitFn, MarketData, StrategyContext } from '../types/market.js';
import { vars } from '../config/vars.js';
import { stopLoss, trailingStopLoss } from '../risk/stops.js';

export function isTimeToBuy(
  data: MarketData,
  entryFns: EntryFn[],
  ctx: StrategyContext = {},
): boolean {
  return entryFns.some((fn) => fn(data, ctx));
}

export type ExitCheckOpts = StrategyContext & {
  stop?: 0 | 1 | 2 | 3;
  boughtAt?: number;
  maxPrice?: number;
};

export function isTimeToExit(
  data: MarketData,
  exitFns: ExitFn[],
  opts: ExitCheckOpts = {},
): boolean {
  const last = data.at(-1)?.Last ?? 0;
  const stop = opts.stop ?? vars.stopType;
  const boughtAt = opts.boughtAt ?? 0;
  const maxPrice = opts.maxPrice ?? 0;

  if (stop === 1 || stop === 3) {
    if (stopLoss(last, boughtAt)) return true;
  }
  if (stop === 2 || stop === 3) {
    if (trailingStopLoss(last, maxPrice)) return true;
  }

  return exitFns.some((fn) => fn(data, opts));
}
