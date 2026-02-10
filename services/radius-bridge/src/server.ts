import express from "express";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "radius-bridge" });
});

app.post("/radius/access", (req, res) => {
  const { username, mac, nasId } = req.body || {};
  if (!username || !mac || !nasId) {
    return res.status(400).json({ result: "reject", reason: "missing required fields" });
  }

  return res.json({
    result: "accept",
    attributes: {
      SessionTimeout: 3600,
      WISPrBandwidthMaxDown: 5120000,
      WISPrBandwidthMaxUp: 2048000
    }
  });
});

app.post("/radius/accounting", (req, res) => {
  const packet = req.body || {};
  return res.json({ accepted: true, packetType: packet.packetType || "Interim-Update" });
});

const port = Number(process.env.PORT || 8080);
app.listen(port, () => {
  console.log(`radius-bridge listening on :${port}`);
});
