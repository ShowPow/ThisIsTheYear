import { useEffect, useMemo, useState } from "react";
import {
  enterPosition,
  exitPosition,
  fetchState,
  selectSymbol,
  startScan,
  stopScan
} from "./api";
import type { BotState, ScanItem } from "./types";

const tabs = ["Scanner", "Positions", "Rules", "Wallet", "Settings"];

function formatNumber(value: number, digits = 2) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(value);
}

function formatUsd(value: number, digits = 2) {
  return `$${formatNumber(value, digits)}`;
}

function formatTime(value?: number | null) {
  if (!value) return "-";
  return new Date(value).toLocaleTimeString();
}

export default function App() {
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [state, setState] = useState<BotState | null>(null);
  const [scan, setScan] = useState<ScanItem[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;

    const poll = async () => {
      try {
        const data = await fetchState();
        if (!alive) return;
        setState(data.state);
        setScan(data.scan);
        if (!data.state.scanning && !data.state.openPosition) {
          await startScan();
        }
      } catch (error) {
        console.error(error);
      }
    };

    poll();
    const timer = setInterval(poll, 1000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  const selected = useMemo(() => {
    if (!state?.selectedSymbol) return null;
    return scan.find((item) => item.symbol === state.selectedSymbol) || null;
  }, [scan, state?.selectedSymbol]);

  const openPosition = state?.openPosition;
  const lastResult = state?.lastResult;

  const handleSelect = async (symbol: string) => {
    if (busy || openPosition) return;
    setBusy(true);
    await selectSymbol(symbol);
    setBusy(false);
  };

  const handleEnter = async () => {
    if (!state?.selectedSymbol || openPosition || busy) return;
    setBusy(true);
    await enterPosition(state.selectedSymbol);
    setBusy(false);
  };

  const handleExit = async () => {
    if (!openPosition || busy) return;
    setBusy(true);
    await exitPosition("manual");
    setBusy(false);
  };

  const handleScanToggle = async () => {
    if (busy) return;
    setBusy(true);
    if (state?.scanning) {
      await stopScan();
    } else {
      await startScan();
    }
    setBusy(false);
  };

  return (
    <div className="app">
      <div className="glow"></div>
      <header className="topbar">
        <div className="brand">
          <div className="brand-title">FItzBot</div>
        </div>
        <nav className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={`tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
              type="button"
            >
              {tab}
            </button>
          ))}
        </nav>
        <div className="status-pill">
          <span className={`pulse ${state?.mode ?? "idle"}`}></span>
          {state?.mode ?? "offline"}
        </div>
      </header>

      <main className="main-grid">
        <section className="terminal">
          <div className="terminal-header">
            <div className="panel-title">Live Scan Feed</div>
            <button className="action" onClick={handleScanToggle} type="button">
              {state?.scanning ? "Pause Scan" : "Start Scan"}
            </button>
          </div>

          <div className="terminal-body">
            <div className="terminal-columns">
              <span>Token</span>
              <span>Price</span>
              <span>1m %</span>
              <span>Liquidity</span>
              <span>Status</span>
            </div>
            <div className="terminal-rows">
              {scan.map((item) => {
                const selectedRow = item.symbol === state?.selectedSymbol;
                return (
                  <button
                    key={item.symbol}
                    className={`terminal-row ${selectedRow ? "selected" : ""}`}
                    onClick={() => handleSelect(item.symbol)}
                    type="button"
                    disabled={!!openPosition}
                  >
                    <span>{item.symbol}</span>
                    <span>{formatUsd(item.price, 6)}</span>
                    <span className={item.change1m >= 0 ? "pos" : "neg"}>
                      {item.change1m >= 0 ? "+" : ""}
                      {formatNumber(item.change1m, 2)}%
                    </span>
                    <span>{formatUsd(item.liquidity, 0)}</span>
                    <span>{selectedRow ? "Selected" : "Watching"}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="side-panel">
          <div className="panel">
            <div className="panel-header">
              <div>
                <div className="panel-title">Selected Coin</div>
                <div className="panel-subtitle">Entry setup + sizing</div>
              </div>
              <span className="chip">{state?.selectedSymbol ?? "None"}</span>
            </div>
            <div className="panel-body">
              <div className="stat-row">
                <span>Current Price</span>
                <strong>{selected ? formatUsd(selected.price, 6) : "-"}</strong>
              </div>
              <div className="stat-row">
                <span>1m Momentum</span>
                <strong className={selected?.change1m && selected.change1m >= 0 ? "pos" : "neg"}>
                  {selected ? `${formatNumber(selected.change1m, 2)}%` : "-"}
                </strong>
              </div>
              <div className="stat-row">
                <span>Liquidity</span>
                <strong>{selected ? formatUsd(selected.liquidity, 0) : "-"}</strong>
              </div>
              <button className="action primary" onClick={handleEnter} type="button">
                Enter Position
              </button>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <div className="panel-title">Active Position</div>
                <div className="panel-subtitle">Single position lock</div>
              </div>
              <span className={`chip ${openPosition ? "live" : ""}`}>
                {openPosition ? "Live" : "Idle"}
              </span>
            </div>
            <div className="panel-body">
              <div className="stat-row">
                <span>Token</span>
                <strong>{openPosition?.symbol ?? "-"}</strong>
              </div>
              <div className="stat-row">
                <span>Entry Price</span>
                <strong>
                  {openPosition ? formatUsd(openPosition.entryPrice, 6) : "-"}
                </strong>
              </div>
              <div className="stat-row">
                <span>Size</span>
                <strong>{openPosition ? `${openPosition.size} SOL` : "-"}</strong>
              </div>
              <div className="stat-row">
                <span>Unrealized PnL</span>
                <strong className={openPosition && openPosition.pnl >= 0 ? "pos" : "neg"}>
                  {openPosition ? `${formatNumber(openPosition.pnl, 3)}%` : "-"}
                </strong>
              </div>
              <div className="stat-row">
                <span>Entry Time</span>
                <strong>{formatTime(openPosition?.entryTime)}</strong>
              </div>
              <button className="action danger" onClick={handleExit} type="button">
                Exit Position
              </button>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <div className="panel-title">Result Tape</div>
                <div className="panel-subtitle">Exit outcome + reason</div>
              </div>
              <span className="chip">{lastResult?.reason ?? "-"}</span>
            </div>
            <div className="panel-body">
              <div className="stat-row">
                <span>Token</span>
                <strong>{lastResult?.symbol ?? "-"}</strong>
              </div>
              <div className="stat-row">
                <span>{"Entry -> Exit"}</span>
                <strong>
                  {lastResult
                    ? `${formatUsd(lastResult.entryPrice, 6)} -> ${formatUsd(
                        lastResult.exitPrice,
                        6
                      )}`
                    : "-"}
                </strong>
              </div>
              <div className="stat-row">
                <span>PnL</span>
                <strong className={lastResult && lastResult.pnl >= 0 ? "pos" : "neg"}>
                  {lastResult ? `${formatNumber(lastResult.pnl, 3)}%` : "-"}
                </strong>
              </div>
              <div className="stat-row">
                <span>Closed</span>
                <strong>{formatTime(lastResult?.exitTime)}</strong>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
