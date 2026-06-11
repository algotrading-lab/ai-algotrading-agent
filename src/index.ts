export { vars } from './config/vars.js';
export { createLogger } from './config/logger.js';
export type { MarketRow, MarketData, EntryFn, ExitFn, BacktestOptions, TradeLog } from './types/market.js';

export { loadMarketFromFile, listMarketsOnDisk, resolveMarketFiles } from './data/csv.js';
export { smaAt, smaPair } from './indicators/sma.js';
export { bollingerBands, bollingerSeries } from './indicators/bollinger.js';

export * as entry from './strategies/entry.js';
export * as exit from './strategies/exit.js';
export { stopLoss, trailingStopLoss } from './risk/stops.js';
export { isTimeToBuy, isTimeToExit } from './engine/signals.js';
export { backtest, backtestMarket } from './engine/backtest.js';
export { tickByTick } from './engine/tickByTick.js';
export { realtime } from './engine/realtime.js';
