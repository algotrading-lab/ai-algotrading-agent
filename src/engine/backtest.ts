import type { BacktestOptions, EntryFn, ExitFn, MarketData, TradeLog } from '../types/market.js';
import { vars } from '../config/vars.js';
import { createLogger, type Logger } from '../config/logger.js';
import {
  listMarketsOnDisk,
  loadMarketFromFile,
  resolveMarketFiles,
  sliceRange,
} from '../data/csv.js';
import { isTimeToBuy, isTimeToExit } from './signals.js';
import { cacheGet, cacheSet } from '../cache/store.js';

const log = createLogger('info');

export async function backtestMarket(
  market: string,
  entryFns: EntryFn[],
  exitFns: ExitFn[],
  opts: {
    interval?: string;
    dateRange?: [number, number];
    smas?: readonly number[];
    emas?: readonly number[];
    commission?: boolean;
    logger?: Logger;
  } = {},
): Promise<TradeLog> {
  const interval = opts.interval ?? vars.defaultInterval;
  const dateRange = opts.dateRange ?? [0, 0];
  const smas = opts.smas ?? vars.defaultSmas;
  const emas = opts.emas ?? vars.defaultEmas;
  const commission = opts.commission ?? vars.commission;
  const logger = opts.logger ?? log;

  const cacheKey = `bt:${market}:${interval}:${dateRange.join('-')}:${smas.join('.')}`;
  const cached = await cacheGet(cacheKey);
  if (cached) {
    try {
      return JSON.parse(cached) as TradeLog;
    } catch {
      /* ignore corrupt cache */
    }
  }

  const full = loadMarketFromFile(market, interval);
  const data = sliceRange(full, dateRange);
  const window = vars.analysisWindow;

  let inPosition = false;
  let buyPrice = 0;
  let highPrice = 0;
  let total = 0;

  const entries: TradeLog['entries'] = [];
  const exits: TradeLog['exits'] = [];

  for (let i = 0; i < data.length - window; i++) {
    const slice = data.slice(i, i + window);
    const execIdx = i + window - 1;

    if (!inPosition) {
      if (isTimeToBuy(slice, entryFns, { smas, emas })) {
        buyPrice = data[execIdx]!.Ask;
        highPrice = buyPrice;
        entries.push({ index: execIdx, price: buyPrice, time: data[execIdx]!.time });
        inPosition = exitFns.length > 0;
        if (!inPosition) {
          /* entry-only mode: immediate mark at bid for P&L snapshot */
          const sell = data[execIdx]!.Bid;
          total += roundPct((sell - buyPrice) / buyPrice);
        }
      }
    } else {
      const last = data[execIdx]!.Last;
      if (last > highPrice) highPrice = last;

      if (
        isTimeToExit(slice, exitFns, {
          smas,
          emas,
          boughtAt: buyPrice,
          maxPrice: highPrice,
        })
      ) {
        const sell = data[execIdx]!.Bid;
        exits.push({ index: execIdx, price: sell, time: data[execIdx]!.time });
        total += roundPct((sell - buyPrice) / buyPrice);
        if (commission) total -= vars.bnbCommission;
        inPosition = false;
      }
    }
  }

  const result: TradeLog = { market, totalPnlPct: roundPct(total), entries, exits };
  logger.info(`[${market}][TOTAL] ${result.totalPnlPct.toFixed(2)}%`);
  await cacheSet(cacheKey, JSON.stringify(result), 3600);
  return result;
}

export async function backtest(options: BacktestOptions): Promise<number> {
  const {
    markets,
    entryFns,
    exitFns = [],
    dateRange = [0, 0] as [number, number],
    smas = vars.defaultSmas,
    emas = vars.defaultEmas,
    interval = vars.defaultInterval,
    fromFile = true,
    commission = vars.commission,
  } = options;

  let targets = markets;
  if (!targets.length && fromFile) {
    targets = listMarketsOnDisk(interval);
  }
  if (!targets.length) {
    log.warn('No markets to backtest');
    return 0;
  }

  const resolved = fromFile ? resolveMarketFiles(targets, interval) : targets;
  log.info(`${resolved.length} market(s) to analyse`);

  let sum = 0;
  for (const market of resolved) {
    const r = await backtestMarket(market, entryFns, exitFns, {
      interval,
      dateRange: dateRange as [number, number],
      smas,
      emas,
      commission,
    });
    sum += r.totalPnlPct;
  }

  log.info(`Total P&L > ${roundPct(sum).toFixed(2)}%`);
  return roundPct(sum);
}

function roundPct(n: number): number {
  return Math.round(n * 100) / 100;
}
