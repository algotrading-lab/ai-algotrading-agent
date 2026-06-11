import { backtest } from '../src/engine/backtest.js';
import { crossSmas as entryCrossSmas } from '../src/strategies/entry.js';
import { crossSmas as exitCrossSmas } from '../src/strategies/exit.js';

const total = await backtest({
  markets: ['BTC-XRP'],
  entryFns: [entryCrossSmas],
  exitFns: [exitCrossSmas],
  smas: [15, 40],
  interval: '10m',
  fromFile: true,
});

if (!Number.isFinite(total)) throw new Error('backtest returned invalid total');
console.log('smoke-test: backtest OK', { totalPct: total });
