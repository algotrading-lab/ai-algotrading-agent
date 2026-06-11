import { describe, expect, it } from 'vitest';
import { loadMarketFromFile } from '../src/data/csv.js';
import { crossSmas } from '../src/strategies/exit.js';

describe('exit.crossSmas', () => {
  const data = loadMarketFromFile('BTC-XRP', '10m');
  const smas = [4, 8, 12];

  it('matches legacy Python test indices', () => {
    expect(crossSmas(data.slice(4778, 4778 + 50), { smas })).toBe(false);
    expect(crossSmas(data.slice(4779, 4779 + 50), { smas })).toBe(true);
    expect(crossSmas(data.slice(4780, 4780 + 50), { smas })).toBe(false);
  });
});
