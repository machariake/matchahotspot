import { Router } from "express";

export const authRouter = Router();

authRouter.post("/api/v1/auth/login-voucher", (req, res) => {
  const voucher = String(req.body?.voucher || "");
  if (!voucher) {
    return res.status(400).json({ error: "voucher is required" });
  }

  return res.json({ token: "demo-token", method: "voucher", voucher });
});
