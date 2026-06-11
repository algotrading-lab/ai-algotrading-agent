import 'dotenv/config';

export const vars = {
  dataDir: process.env.DATA_DIR ?? '.',
  logsDir: process.env.LOGS_DIR ?? '.',
  defaultInterval: process.env.DEFAULT_INTERVAL ?? '10m',
  defaultSmas: [10, 20, 30],
  defaultEmas: [2, 4, 8],
  stopType: Number(process.env.STOP_TYPE ?? '3') as 0 | 1 | 2 | 3,
  stopLossPct: Number(process.env.STOP_LOSS_PCT ?? '2'),
  trailingLossPct: Number(process.env.TRAILING_LOSS_PCT ?? '3'),
  commission: (process.env.COMMISSION_ENABLED ?? 'true') !== 'false',
  bnbCommission: Number(process.env.BNB_COMMISSION ?? '0.075'),
  analysisWindow: 110,
} as const;
