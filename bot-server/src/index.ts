import express from "express";
import cors from "cors";
import type { BotState, OpenPosition, PositionResult, ScanItem } from "./types.js";
import { loadKeypairFromEnv, loadKeypairFromFile } from "./solana.js";

const PORT = Number(process.env.PORT || 7001);

const app = express();
app.use(cors());
app.use(express.json());

const symbols = [
  "BONK",
  "WIF",
  "POPCAT",
  "JUP",
  "PYTH",
  "DRIFT",
  "RAY",
  "SAMO",
  "HADES",
  "MEW"
];

let scanData: ScanItem[] = [];
const wallet = loadKeypairFromEnv() || loadKeypairFromFile();
let state: BotState = {
  mode: "idle",
  scanning: false,
  selectedSymbol: null,
  openPosition: null,
  lastResult: null,
  updatedAt: Date.now()
};

function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function startScanLoop() {
  if (state.scanning) {
    return;
  }
  state.scanning = true;
  state.mode = "scanning";
  state.updatedAt = Date.now();
}

function stopScanLoop() {
  state.scanning = false;
  if (!state.openPosition) {
    state.mode = "idle";
  }
  state.updatedAt = Date.now();
}

setInterval(() => {
  if (!state.scanning || state.openPosition) {
    return;
  }
  scanData = symbols.map((symbol) => {
    const price = randomInRange(0.0005, 3.5);
    return {
      symbol,
      price: Number(price.toFixed(6)),
      change1m: Number(randomInRange(-3, 3).toFixed(2)),
      liquidity: Number(randomInRange(50_000, 3_000_000).toFixed(0))
    };
  });
  state.updatedAt = Date.now();
}, 1000);

setInterval(() => {
  if (!state.openPosition) {
    return;
  }
  const drift = randomInRange(-0.6, 0.8);
  const pnl = Number((state.openPosition.pnl + drift).toFixed(4));
  state.openPosition = {
    ...state.openPosition,
    pnl
  };
  state.updatedAt = Date.now();
}, 1000);

app.get("/health", (_req, res) => {
  res.json({ ok: true, wallet: wallet?.publicKey.toBase58() ?? null });
});

app.get("/state", (_req, res) => {
  res.json({
    state,
    scan: scanData
  });
});

app.post("/scan/start", (_req, res) => {
  if (state.openPosition) {
    res.status(409).json({ error: "Position already open." });
    return;
  }
  startScanLoop();
  res.json({ ok: true, state });
});

app.post("/scan/stop", (_req, res) => {
  stopScanLoop();
  res.json({ ok: true, state });
});

app.post("/position/select", (req, res) => {
  const symbol = String(req.body?.symbol || "").trim().toUpperCase();
  if (!symbol) {
    res.status(400).json({ error: "symbol required" });
    return;
  }
  state.selectedSymbol = symbol;
  state.updatedAt = Date.now();
  res.json({ ok: true, state });
});

app.post("/position/enter", (req, res) => {
  const symbol = String(req.body?.symbol || "").trim().toUpperCase();
  if (state.openPosition) {
    res.status(409).json({ error: "Position already open." });
    return;
  }
  if (!symbol) {
    res.status(400).json({ error: "symbol required" });
    return;
  }
  const entryPrice = Number(randomInRange(0.001, 3).toFixed(6));
  const position: OpenPosition = {
    symbol,
    entryPrice,
    size: Number(randomInRange(0.1, 2.5).toFixed(3)),
    entryTime: Date.now(),
    pnl: 0
  };
  state.openPosition = position;
  state.mode = "in-position";
  state.scanning = false;
  state.selectedSymbol = symbol;
  state.updatedAt = Date.now();
  res.json({ ok: true, state });
});

app.post("/position/exit", (req, res) => {
  if (!state.openPosition) {
    res.status(409).json({ error: "No open position." });
    return;
  }
  const reason = String(req.body?.reason || "manual");
  const exitPrice = Number(
    (state.openPosition.entryPrice * (1 + state.openPosition.pnl / 100)).toFixed(6)
  );
  const result: PositionResult = {
    symbol: state.openPosition.symbol,
    entryPrice: state.openPosition.entryPrice,
    exitPrice,
    size: state.openPosition.size,
    pnl: state.openPosition.pnl,
    exitTime: Date.now(),
    reason
  };
  state.lastResult = result;
  state.openPosition = null;
  state.mode = "scanning";
  state.scanning = true;
  state.updatedAt = Date.now();
  res.json({ ok: true, state, result });
});

app.listen(PORT, () => {
  console.log(`Bot server listening on ${PORT}`);
});
