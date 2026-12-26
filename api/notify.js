// Called by the Supabase job (notifications.sql) to deliver one notification.
const webpush = require("web-push");

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (req.method !== "POST" || !secret || req.headers["x-cron-secret"] !== secret) return res.status(401).end();
  const { sub, title, body } = req.body || {};
  if (!sub || !sub.endpoint) return res.status(400).end();
  webpush.setVapidDetails("https://planner-wine-delta-81.vercel.app", process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  try {
    await webpush.sendNotification(sub, JSON.stringify({ title, body }), { TTL: 1800 });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(502).json({ error: e.statusCode || e.message });
  }
};
