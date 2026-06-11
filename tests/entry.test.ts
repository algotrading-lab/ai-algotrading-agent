import { describe, expect, it } from 'vitest';
import { loadMarketFromFile } from '../src/data/csv.js';
import { crossSmas } from '../src/strategies/entry.js';

describe('entry.crossSmas', () => {
  const data = loadMarketFromFile('BTC-XRP', '10m');
  const smas = [4, 8, 12];

  it('matches legacy Python test indices', () => {
    expect(crossSmas(data.slice(4416, 4416 + 50), { smas })).toBe(false);
    expect(crossSmas(data.slice(4417, 4417 + 50), { smas })).toBe(true);
    expect(crossSmas(data.slice(4418, 4418 + 50), { smas })).toBe(false);
  });
});
