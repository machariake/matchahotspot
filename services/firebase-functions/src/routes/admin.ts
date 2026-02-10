import { Router } from "express";
import { campaigns, wallets } from "../data/mock-store";
import { previewCampaignImpact } from "../domain/campaigns";

export const adminRouter = Router();

adminRouter.get("/api/v1/admin/sessions/active", (_req, res) => {
  return res.json({
    items: [{ sessionId: "S001", user: "user-1", site: "HQ", mbUsed: 144 }],
    total: 1
  });
});

adminRouter.get("/api/v1/admin/campaigns/preview", (_req, res) => {
  return res.json(previewCampaignImpact(campaigns));
});

adminRouter.get("/api/v1/admin/wallets", (_req, res) => {
  return res.json({
    items: Object.values(wallets),
    total: Object.keys(wallets).length
  });
});
