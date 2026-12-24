// ThemeLoop waitlist capture. Stores signups in a dedicated store only:
// Upstash Redis / Vercel KV (REST) if configured, else private Vercel Blob.
// No env configured -> honest 503, never a fake success.
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};
  // Honeypot: bots fill the hidden field; pretend success, store nothing.
  if (body.company) return res.status(200).json({ ok: true });

  const email = String(body.email || "").trim().toLowerCase();
  const wouldpay = String(body.wouldpay || "").trim().slice(0, 120);
  const theme = String(body.theme || "").trim().slice(0, 80);
  const backoffice = String(body.backoffice || "").trim().slice(0, 120);
  const upsells = String(body.upsells || "").trim().slice(0, 300);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ ok: false, error: "Enter a valid email." });
  }
  if (!wouldpay) {
    return res.status(400).json({ ok: false, error: "Pick a would-pay answer." });
  }
  const record = JSON.stringify({
    email,
    wouldpay,
    backoffice,
    upsells,
    theme,
    at: new Date().toISOString(),
    source: "themeloop-landing",
  });

  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  try {
    if (kvUrl && kvToken) {
      // Dedupe by email in a set; full records in a list.
      const r = await fetch(`${kvUrl}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${kvToken}`, "Content-Type": "application/json" },
        body: JSON.stringify([
          ["SADD", "themeloop:waitlist:emails", email],
          ["RPUSH", "themeloop:waitlist:records", record],
        ]),
      });
      if (!r.ok) throw new Error("kv " + r.status);
      return res.status(200).json({ ok: true });
    }
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
    if (blobToken) {
      const name = `themeloop-waitlist/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.json`;
      const r = await fetch(`https://blob.vercel-storage.com/${name}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${blobToken}`,
          "x-api-version": "7",
          "x-access": "private",
          "x-content-type": "application/json",
          "x-add-random-suffix": "0",
        },
        body: record,
      });
      if (!r.ok) throw new Error("blob " + r.status);
      return res.status(200).json({ ok: true });
    }
  } catch (e) {
    console.error("waitlist store failed:", e.message);
    return res.status(502).json({ ok: false, error: "Signup storage failed. Try again." });
  }
  console.error("waitlist: no storage env configured");
  return res.status(503).json({ ok: false, error: "Waitlist storage is not configured yet." });
};
