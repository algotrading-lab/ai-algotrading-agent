import type { MarketData, StrategyContext } from '../types/market.js';
import { smaPair } from '../indicators/sma.js';

/** Exit when fast SMA crosses below slow SMA (legacy `exit.cross_smas`). */
export function crossSmas(
  data: MarketData,
  ctx: StrategyContext = {},
): boolean {
  const smas = ctx.smas ?? [10, 20];
  const { fastNow, slowNow, fastPrev, slowPrev } = smaPair(data, smas[0]!, smas[1]!);
  if ([fastNow, slowNow, fastPrev, slowPrev].some(Number.isNaN)) return false;
  return fastNow < slowNow && fastPrev > slowPrev;
}
