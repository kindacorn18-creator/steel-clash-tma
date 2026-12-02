// Vercel Serverless Function: POST /api/webhook
// Approves Telegram Stars pre_checkout_query & replies to /start with Play Mini App button
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ ok: true, status: 'Steel Clash Bot Webhook Ready' });
  }

  const botToken = process.env.BOT_TOKEN;
  const appUrl = process.env.APP_URL || `https://${req.headers.host}`;
  if (!botToken) return res.status(200).json({ ok: false, error: 'BOT_TOKEN missing' });

  const update = req.body || {};
  try {
    if (update.pre_checkout_query) {
      await fetch(`https://api.telegram.org/bot${botToken}/answerPreCheckoutQuery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pre_checkout_query_id: update.pre_checkout_query.id, ok: true })
      });
    }
    if (update.message && update.message.text && update.message.text.startsWith('/start')) {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: update.message.chat.id,
          text: '💥 Welcome to *Steel Clash: Turbo Artillery!*\n\nCommand 6 unique Tanks & Combat Cars (Buggy, Rocket Truck, Cyber Humvee, Monster Truck, Hover-Tank) with 15 explosive weapons, destructible terrain, 15 Campaign Stages & 2P Pass-and-Play PvP!',
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [[{ text: '🚜 Play Steel Clash!', web_app: { url: appUrl } }]]
          }
        })
      });
    }
  } catch (err) {
    console.error('Webhook error:', err);
  }
  return res.status(200).json({ ok: true });
}
