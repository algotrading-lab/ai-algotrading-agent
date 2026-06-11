import type { MarketData, StrategyContext } from '../types/market.js';
import { smaPair } from '../indicators/sma.js';

/** Entry when fast SMA crosses above slow SMA (legacy `entry.cross_smas`). */
export function crossSmas(
  data: MarketData,
  ctx: StrategyContext = {},
): boolean {
  const smas = ctx.smas ?? [5, 10];
  const { fastNow, slowNow, fastPrev, slowPrev } = smaPair(data, smas[0]!, smas[1]!);
  if ([fastNow, slowNow, fastPrev, slowPrev].some(Number.isNaN)) return false;
  return fastNow > slowNow && fastPrev < slowPrev;
}
