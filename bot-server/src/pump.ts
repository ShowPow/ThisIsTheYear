export type PumpBuyParams = {
  mint: string;
  amountSol: number;
};

export async function buyOnPump(_params: PumpBuyParams): Promise<string> {
  // TODO: integrate your existing Pump.fun buy function here.
  return "pump-buy-tx-placeholder";
}

export async function sellOnPump(_mint: string, _amount: number): Promise<string> {
  // TODO: implement when ready.
  return "pump-sell-tx-placeholder";
}
