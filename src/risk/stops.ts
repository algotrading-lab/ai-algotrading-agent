import { vars } from '../config/vars.js';

export function stopLoss(
  last: number,
  entryPrice: number,
  percentage = vars.stopLossPct,
): boolean {
  return last <= entryPrice * (1 - percentage * 0.01);
}

export function trailingStopLoss(
  last: number,
  peakPrice: number,
  percentage = vars.trailingLossPct,
): boolean {
  return last <= peakPrice * (1 - percentage * 0.01);
}
