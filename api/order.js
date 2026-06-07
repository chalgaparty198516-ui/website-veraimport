// Vercel Serverless Function: POST /api/order
// Receives an order JSON from the storefront and forwards it to Telegram.
// Secrets (bot token, chat id) live in Vercel Environment Variables,
// NOT in the public site code.
//
// Required env vars on Vercel:
//   TELEGRAM_BOT_TOKEN  — token from @BotFather
//   TELEGRAM_CHAT_ID    — your private chat id
//
// Optional:
//   ALLOWED_ORIGIN      — exact origin allowed to call (e.g. https://yourname.vercel.app).
//                          If unset, any origin is allowed (still requires POST + JSON).

module.exports = async function handler(req, res) {
  // CORS for browser fetch
  const origin = req.headers.origin || '';
  const allowed = process.env.ALLOWED_ORIGIN;
  if (allowed && origin && origin !== allowed) {
    return res.status(403).json({ ok: false, error: 'origin not allowed' });
  }
  res.setHeader('Access-Control-Allow-Origin', allowed || origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method not allowed' });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return res.status(500).json({ ok: false, error: 'telegram env not configured' });
  }

  let order;
  try {
    order = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ ok: false, error: 'invalid json' });
  }
  if (!order || !order.id || !Array.isArray(order.items)) {
    return res.status(400).json({ ok: false, error: 'invalid order' });
  }

  const c = order.customer || {};
  const fmt = (n) => `${Number(n || 0).toLocaleString('ru-RU')} ${order.currency || ''}`.trim();
  const lines = [
    `🛍 *Заказ ${order.id}*`,
    `*Клиент:* ${c.name || '—'}`,
    `*Телефон:* ${c.phone || '—'}`,
    `*Email:* ${c.email || '—'}`,
    `*Адрес:* ${c.city || '—'}, ${c.address || '—'}`,
    `*Оплата:* ${c.pay === 'card' ? 'Карта' : 'При получении'}`,
    '',
    ...order.items.map((i) => `• ${i.title} × ${i.qty} = ${fmt(i.lineTotal)}`),
    '',
  ];
  if (order.subtotal != null) lines.push(`Подытог: ${fmt(order.subtotal)}`);
  if (order.promo && order.discount) {
    lines.push(`Скидка (${order.promo.code} −${order.promo.pct}%): −${fmt(order.discount)}`);
  }
  lines.push(`*Итого: ${fmt(order.total)}*`);

  const tgUrl = `https://api.telegram.org/bot${token}/sendMessage`;
  let tgResp;
  try {
    tgResp = await fetch(tgUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        parse_mode: 'Markdown',
      }),
    });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'telegram fetch failed', detail: String(e) });
  }
  const tgBody = await tgResp.json().catch(() => ({}));
  if (!tgResp.ok || !tgBody.ok) {
    return res.status(502).json({ ok: false, error: 'telegram api error', telegram: tgBody });
  }
  return res.status(200).json({ ok: true });
};
