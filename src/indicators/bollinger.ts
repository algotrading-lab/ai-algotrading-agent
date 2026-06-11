import type { MarketData } from '../types/market.js';
import { smaAt } from './sma.js';

/** Sample std (ddof=1) to match pandas rolling().std(). */
function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((a, v) => a + (v - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

export type BollingerBands = { upper: number; lower: number; middle: number };

/** Bollinger bands at the last index of the window. */
export function bollingerBands(
  data: MarketData,
  windowSize = 10,
  numStd = 3,
): BollingerBands {
  const last = data.length - 1;
  const start = last - windowSize + 1;
  if (start < 0) return { upper: Number.NaN, lower: Number.NaN, middle: Number.NaN };

  const slice = data.slice(start, last + 1).map((r) => r.Last);
  const middle = smaAt(data, windowSize, last);
  const sd = stdDev(slice);
  return {
    upper: middle + sd * numStd,
    lower: middle - sd * numStd,
    middle,
  };
}

/** Rolling Bollinger series (NaN-padded like pandas). */
export function bollingerSeries(
  prices: number[],
  windowSize = 5,
  numStd = 3,
): { upper: number[]; lower: number[]; middle: number[] } {
  const upper: number[] = [];
  const lower: number[] = [];
  const middle: number[] = [];

  for (let i = 0; i < prices.length; i++) {
    if (i < windowSize - 1) {
      upper.push(Number.NaN);
      lower.push(Number.NaN);
      middle.push(Number.NaN);
      continue;
    }
    const slice = prices.slice(i - windowSize + 1, i + 1);
    const m = slice.reduce((a, b) => a + b, 0) / windowSize;
    const sd = stdDev(slice);
    middle.push(m);
    upper.push(m + sd * numStd);
    lower.push(m - sd * numStd);
  }
  return { upper, lower, middle };
}
