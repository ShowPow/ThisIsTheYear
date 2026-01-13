# Solana HFT Bot (Scaffold)

This is a minimal scaffold for a Solana high frequency trading bot with a realtime UI.

## Ports
- UI: `http://localhost:7000`
- Server: `http://localhost:7001`

## Docker quickstart
1. Put your wallet file in the Docker volume or mount your own path.
   - Expected format: a JSON array of secret key bytes (the default Solana keypair format).
2. Build + run:

```bash
docker compose up --build
```

The server will load `WALLET_SECRET` and `SOLANA_RPC_URL` from `.env`, and will also look for a wallet at `/data/wallet.json` inside the container. `WALLET_SECRET` can be either a JSON array of secret key bytes or a base58-encoded secret key string. It exposes the loaded wallet pubkey in `/health` so you can confirm the public key.

## Live reload (dev)
Use the dev compose file to enable hot reload for both UI and server:

```bash
docker compose -f docker-compose.dev.yml up
```

## Local dev (no Docker)

```bash
# Terminal 1
cd bot-server
npm install
npm run dev

# Terminal 2
cd bot-ui
npm install
npm run dev
```

## Workflow (current behavior)
- SCAN -> SELECT COIN -> ENTER -> EXIT -> RETURN TO SCAN
- Only one position at a time. When a position is open, scanning is paused.

## Notes
- `bot-server/src/pump.ts` is a placeholder for your Pump.fun buy/sell integration.
- `bot-server/src/solana.ts` contains wallet loading helpers.
- The Raydium/Jupiter integration is stubbed; wire in your execution layer where needed.
