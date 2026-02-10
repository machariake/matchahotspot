import { AccessDecision, AccessRequest, Campaign, Plan, Wallet } from "@matcha/shared";

export interface PolicyContext {
  plan: Plan;
  wallet: Wallet;
  campaigns: Campaign[];
  activeSessionCount: number;
}

export function resolveCampaigns(campaigns: Campaign[]): Campaign[] {
  const eligible = campaigns.filter((c) => c.active).sort((a, b) => b.priority - a.priority);
  if (eligible.length === 0) {
    return [];
  }

  const first = eligible[0];
  if (first.stackMode === "exclusive") {
    return [first];
  }

  return eligible;
}

export function evaluateAccessPolicy(request: AccessRequest, ctx: PolicyContext): AccessDecision {
  if (!request.username || !request.mac || !request.nasId) {
    return { decision: "REJECT", reasonCode: "INVALID_REQUEST", message: "Missing required fields" };
  }

  if (ctx.activeSessionCount >= ctx.plan.concurrentSessionLimit) {
    return {
      decision: "REJECT",
      reasonCode: "CONCURRENT_LIMIT_REACHED",
      message: "Concurrent session limit reached"
    };
  }

  if (ctx.wallet.balanceCents <= 0) {
    return {
      decision: "REJECT",
      reasonCode: "INSUFFICIENT_BALANCE",
      message: "Wallet balance is not enough"
    };
  }

  const applied = resolveCampaigns(ctx.campaigns);
  const bonusMb = applied.reduce((acc, c) => acc + (c.bonusDataMb ?? 0), 0);

  return {
    decision: "ACCEPT",
    sessionTimeoutSec: ctx.plan.validityMinutes * 60,
    idleTimeoutSec: 300,
    rateLimit: { downKbps: ctx.plan.downKbps, upKbps: ctx.plan.upKbps },
    quota: { remainingMb: ctx.plan.dataQuotaMb + bonusMb },
    disconnectOnExhaust: true,
    contextId: `ctx_${Date.now()}`
  };
}
