import type { MarketData } from '../types/market.js';

/** Simple moving average of `Last` at row index (NaN if insufficient history). */
export function smaAt(data: MarketData, period: number, index: number): number {
  const start = index - period + 1;
  if (start < 0 || period <= 0) return Number.NaN;
  let sum = 0;
  for (let i = start; i <= index; i++) sum += data[i]!.Last;
  return sum / period;
}

/** Last and previous SMA values for crossover detection. */
export function smaPair(
  data: MarketData,
  fast: number,
  slow: number,
): { fastNow: number; slowNow: number; fastPrev: number; slowPrev: number } {
  const last = data.length - 1;
  const prev = last - 1;
  return {
    fastNow: smaAt(data, fast, last),
    slowNow: smaAt(data, slow, last),
    fastPrev: smaAt(data, fast, prev),
    slowPrev: smaAt(data, slow, prev),
  };
}
