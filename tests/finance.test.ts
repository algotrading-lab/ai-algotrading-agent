import { describe, expect, it } from 'vitest';
import { bollingerSeries } from '../src/indicators/bollinger.js';

describe('bollingerBands', () => {
  it('matches legacy pandas rolling values', () => {
    const prices = [10, 12, 12, 13, 9, 12, 12, 13];
    const { upper, lower, middle } = bollingerSeries(prices, 5, 3);

    expect(middle[4]).toBeCloseTo(11.2, 4);
    expect(upper[4]).toBeCloseTo(16.129503, 4);
    expect(lower[4]).toBeCloseTo(6.270497, 4);
    expect(middle[7]).toBeCloseTo(11.8, 4);
    expect(upper[7]).toBeCloseTo(16.729503, 4);
    expect(lower[7]).toBeCloseTo(6.870497, 4);
  });
});
