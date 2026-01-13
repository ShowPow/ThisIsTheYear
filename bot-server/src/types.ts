export type BotMode = "scanning" | "in-position" | "idle";

export type BotState = {
  mode: BotMode;
  scanning: boolean;
  selectedSymbol: string | null;
  openPosition: OpenPosition | null;
  lastResult: PositionResult | null;
  updatedAt: number;
};

export type OpenPosition = {
  symbol: string;
  entryPrice: number;
  size: number;
  entryTime: number;
  pnl: number;
};

export type PositionResult = {
  symbol: string;
  entryPrice: number;
  exitPrice: number;
  size: number;
  pnl: number;
  exitTime: number;
  reason: string;
};

export type ScanItem = {
  symbol: string;
  price: number;
  change1m: number;
  liquidity: number;
};
