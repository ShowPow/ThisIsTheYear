import type { BotState, ScanItem } from "./types";

const BASE_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:7001";

export async function fetchState(): Promise<{ state: BotState; scan: ScanItem[] }> {
  const res = await fetch(`${BASE_URL}/state`);
  if (!res.ok) {
    throw new Error("Failed to fetch state");
  }
  return res.json();
}

export async function startScan() {
  await fetch(`${BASE_URL}/scan/start`, { method: "POST" });
}

export async function stopScan() {
  await fetch(`${BASE_URL}/scan/stop`, { method: "POST" });
}

export async function selectSymbol(symbol: string) {
  await fetch(`${BASE_URL}/position/select`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symbol })
  });
}

export async function enterPosition(symbol: string) {
  await fetch(`${BASE_URL}/position/enter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symbol })
  });
}

export async function exitPosition(reason: string) {
  await fetch(`${BASE_URL}/position/exit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason })
  });
}
