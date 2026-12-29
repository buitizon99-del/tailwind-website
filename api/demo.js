// Vercel function: emails website form submissions to info@tailwindbooking.com via Resend.
// Needs env RESEND_API_KEY. Optional: LEAD_TO (default info@tailwindbooking.com), LEAD_FROM.
const esc = (s) => String(s || '').slice(0, 2000).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIND = { demo: 'Demo request', contact: 'Contact message', report: 'Cost report request', download: 'Template request', captain: 'Captain application', pro: 'Repair pro application' };

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  if (b.website) return res.status(200).json({ ok: true }); // bot trap
  const email = String(b.email || '').trim(), phone = String(b.phone || b.mobile_number || '').trim();
  const okEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email), okPhone = phone.replace(/\D/g, '').length >= 7;
  if (!okEmail && !okPhone) return res.status(400).json({ ok: false, error: 'missing contact' });
  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ ok: false, error: 'not configured' });
  const skip = new Set(['website', 'kind']);
  const rows = Object.entries(b).filter(([k, v]) => !skip.has(k) && v && String(v).trim())
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#5A6370">${esc(k.replace(/_/g, ' '))}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join('');
  const who = String(b.company || b.name || b.full_name || email || phone).slice(0, 80);
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.LEAD_FROM || 'Tailwind Website <website@tailwindbooking.com>',
      to: [process.env.LEAD_TO || 'info@tailwindbooking.com'],
      ...(okEmail ? { reply_to: email } : {}),
      subject: `${KIND[b.kind] || 'Website form'} · ${who}`,
      html: `<table style="font-family:Arial,sans-serif;font-size:15px">${rows}</table>`,
    }),
  });
  if (!r.ok) return res.status(502).json({ ok: false, error: 'send failed' });
  return res.status(200).json({ ok: true });
};
