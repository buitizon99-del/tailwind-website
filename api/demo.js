// Vercel function: emails demo and contact requests to info@tailwindbooking.com via Resend.
// Needs env RESEND_API_KEY. Optional: LEAD_TO (default info@tailwindbooking.com), LEAD_FROM.
const esc = (s) => String(s || '').slice(0, 2000).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  if (b.website) return res.status(200).json({ ok: true }); // bot trap
  if (!b.name || !b.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email)) return res.status(400).json({ ok: false, error: 'missing' });
  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ ok: false, error: 'not configured' });
  const rows = [['Name', b.name], ['Business', b.company], ['Email', b.email], ['Phone', b.phone], ['Rents', b.rents], ['Units', b.units], ['Topic', b.topic], ['Message', b.message], ['Page', b.page]]
    .filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#5A6370">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join('');
  const subject = (b.kind === 'contact' ? 'Contact message' : 'Demo request') + ` · ${String(b.company || b.name).slice(0, 80)}`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.LEAD_FROM || 'Tailwind Website <website@tailwindbooking.com>',
      to: [process.env.LEAD_TO || 'info@tailwindbooking.com'],
      reply_to: b.email,
      subject,
      html: `<table style="font-family:Arial,sans-serif;font-size:15px">${rows}</table>`,
    }),
  });
  if (!r.ok) return res.status(502).json({ ok: false, error: 'send failed' });
  return res.status(200).json({ ok: true });
};
