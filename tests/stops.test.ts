import { describe, expect, it } from 'vitest';
import { stopLoss, trailingStopLoss } from '../src/risk/stops.js';

describe('stop loss', () => {
  it('triggers when price drops below threshold', () => {
    expect(stopLoss(97, 100, 2)).toBe(true);
    expect(stopLoss(99, 100, 2)).toBe(false);
  });

  it('trailing stop uses peak price', () => {
    expect(trailingStopLoss(96, 100, 3)).toBe(true);
    expect(trailingStopLoss(98, 100, 3)).toBe(false);
  });
});
