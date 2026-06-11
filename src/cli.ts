#!/usr/bin/env node
import { backtest } from './engine/backtest.js';
import { tickByTick } from './engine/tickByTick.js';
import { crossSmas as entryCrossSmas } from './strategies/entry.js';
import { crossSmas as exitCrossSmas } from './strategies/exit.js';
import { createLogger } from './config/logger.js';
import { closeRedisClient, isRedisEnabled, pingRedis } from './cache/redis.js';

const log = createLogger('info');

async function main() {
  if (isRedisEnabled()) {
    const ok = await pingRedis();
    log[ok ? 'info' : 'warn'](ok ? 'Redis connected' : 'Redis unreachable — in-memory cache');
  }

  const cmd = process.argv[2] ?? 'backtest';
  const market = process.argv[3] ?? 'BTC-XRP';
  const smas = [15, 40];

  try {
    if (cmd === 'backtest') {
      const total = await backtest({
        markets: [market],
        entryFns: [entryCrossSmas],
        exitFns: [exitCrossSmas],
        smas,
        interval: '10m',
        fromFile: true,
      });
      log.info('Backtest complete', { market, totalPct: total });
    } else if (cmd === 'tick') {
      const total = await tickByTick(market, [entryCrossSmas], [exitCrossSmas], {
        smas,
        interval: '10m',
        refreshMs: 0,
      });
      log.info('Tick-by-tick complete', { market, totalPct: total });
    } else {
      log.error(`Unknown command: ${cmd}. Use: backtest | tick`);
      process.exitCode = 1;
    }
  } finally {
    await closeRedisClient();
  }
}

main().catch((err) => {
  log.error('Fatal', { err: String(err) });
  process.exit(1);
});
