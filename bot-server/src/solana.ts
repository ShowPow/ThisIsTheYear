import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import bs58 from "bs58";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const RPC_URL = process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";

export const connection = new Connection(RPC_URL, "confirmed");

export function loadKeypairFromEnv(): Keypair | null {
  const secret = process.env.WALLET_SECRET;
  if (!secret) {
    return null;
  }
  const trimmed = secret.trim();
  try {
    if (trimmed.startsWith("[")) {
      const bytes = Uint8Array.from(JSON.parse(trimmed));
      return Keypair.fromSecretKey(bytes);
    }
    const bytes = bs58.decode(trimmed);
    return Keypair.fromSecretKey(bytes);
  } catch {
    return null;
  }
}

export function loadKeypairFromFile(path = "/data/wallet.json"): Keypair | null {
  try {
    const file = readFileSync(resolve(path), "utf8");
    const trimmed = file.trim();
    if (trimmed.startsWith("[")) {
      const bytes = Uint8Array.from(JSON.parse(trimmed));
      return Keypair.fromSecretKey(bytes);
    }
    const bytes = bs58.decode(trimmed);
    return Keypair.fromSecretKey(bytes);
  } catch {
    return null;
  }
}

export async function getSolBalance(address: string): Promise<number> {
  const pubkey = new PublicKey(address);
  const lamports = await connection.getBalance(pubkey, "confirmed");
  return lamports / 1_000_000_000;
}
