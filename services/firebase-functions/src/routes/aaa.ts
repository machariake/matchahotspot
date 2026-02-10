import { Router } from "express";
import { AccessRequest } from "@matcha/shared";
import { defaultPlan, campaigns, wallets, activeSessionsByUser } from "../data/mock-store";
import { evaluateAccessPolicy } from "../domain/policy";
import { applyCharge } from "../domain/billing";
import { getUserId } from "../lib/http";

export const aaaRouter = Router();

aaaRouter.post("/api/v1/aaa/access-request", (req, res) => {
  const body = req.body as AccessRequest;
  const userId = getUserId(req);
  const decision = evaluateAccessPolicy(body, {
    plan: defaultPlan,
    wallet: wallets[userId] ?? { userId, balanceCents: 0, currency: "USD" },
    campaigns,
    activeSessionCount: activeSessionsByUser[userId] ?? 0
  });

  return res.status(decision.decision === "ACCEPT" ? 200 : 403).json(decision);
});

aaaRouter.post("/api/v1/aaa/accounting-interim", (req, res) => {
  const sessionId = String(req.body?.sessionId || "");
  if (!sessionId) {
    return res.status(400).json({ error: "sessionId is required" });
  }

  const userId = getUserId(req);
  const wallet = wallets[userId] ?? { userId, balanceCents: 0, currency: "USD" };
  const result = applyCharge(wallet, {
    bytesUp: Number(req.body?.bytesUp || 0),
    bytesDown: Number(req.body?.bytesDown || 0),
    durationSeconds: Number(req.body?.durationSeconds || 0),
    pricePerMbCents: 1,
    pricePerMinuteCents: 2
  });

  wallets[userId] = { ...wallet, balanceCents: result.remainingBalanceCents };

  return res.json({ accepted: true, sessionId, ...result });
});
