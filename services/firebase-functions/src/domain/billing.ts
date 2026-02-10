import { Wallet } from "@matcha/shared";

export interface ChargeInput {
  bytesUp: number;
  bytesDown: number;
  durationSeconds: number;
  pricePerMbCents: number;
  pricePerMinuteCents: number;
}

export interface ChargeResult {
  chargeCents: number;
  remainingBalanceCents: number;
  disconnectedForLowBalance: boolean;
}

export function calculateChargeCents(input: ChargeInput): number {
  const totalMb = (input.bytesUp + input.bytesDown) / (1024 * 1024);
  const totalMinutes = input.durationSeconds / 60;
  return Math.max(
    0,
    Math.round(totalMb * input.pricePerMbCents + totalMinutes * input.pricePerMinuteCents)
  );
}

export function applyCharge(wallet: Wallet, input: ChargeInput): ChargeResult {
  const chargeCents = calculateChargeCents(input);
  const remaining = wallet.balanceCents - chargeCents;

  if (remaining <= 0) {
    return {
      chargeCents: wallet.balanceCents,
      remainingBalanceCents: 0,
      disconnectedForLowBalance: true
    };
  }

  return {
    chargeCents,
    remainingBalanceCents: remaining,
    disconnectedForLowBalance: false
  };
}
