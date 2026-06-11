/** One OHLCV + order-book snapshot row (matches legacy CSV columns). */
export interface MarketRow {
  Ask: number;
  BaseVolume: number;
  Bid: number;
  High: number;
  Last: number;
  Low: number;
  OpenBuy: number;
  OpenSell: number;
  time: string;
}

export type MarketData = MarketRow[];

export type StrategyContext = {
  smas?: readonly number[];
  emas?: readonly number[];
};

export type EntryFn = (data: MarketData, ctx?: StrategyContext) => boolean;
export type ExitFn = (data: MarketData, ctx?: StrategyContext) => boolean;

export type DateRange = [number, number] | [string, string];

export type BacktestOptions = {
  markets: string[];
  entryFns: EntryFn[];
  exitFns?: ExitFn[];
  dateRange?: DateRange;
  smas?: readonly number[];
  emas?: readonly number[];
  interval?: string;
  fromFile?: boolean;
  commission?: boolean;
};

export type TradeLog = {
  market: string;
  totalPnlPct: number;
  entries: Array<{ index: number; price: number; time: string }>;
  exits: Array<{ index: number; price: number; time: string }>;
};
