// Vercel Serverless Function: POST /api/create-invoice
// Supports 3 commercial Telegram Stars (XTR) packs for Steel Clash: Turbo Artillery
const CATALOG = {
  starter: { title: 'Steel Clash Starter Pack',      description: '+400 Coins + Cyber Neon Paint',                        stars: 15 },
  allveh:  { title: 'Unlock All 6 Vehicles & Tanks', description: 'Unlock Buggy, Rocket Truck, Humvee, Monster & Hover!', stars: 50 },
  vip:     { title: 'Steel Clash VIP Sultan Pack',   description: '+2,000 Coins + Royal Gold Paint + Ad-Free Forever',    stars: 100 }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const botToken = process.env.BOT_TOKEN;
  if (!botToken) return res.status(500).json({ error: 'BOT_TOKEN is not configured in Vercel' });

  const { userId = 'guest', item = 'vip' } = req.body || {};
  const pack = CATALOG[item] || CATALOG.vip;

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/createInvoiceLink`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: pack.title,
        description: pack.description,
        payload: `steel_${item}_${userId}_${Date.now()}`,
        provider_token: '', // Must be empty string for Telegram Stars (XTR)
        currency: 'XTR',
        prices: [{ label: pack.title, amount: pack.stars }]
      })
    });
    const data = await tgRes.json();
    if (!data.ok) return res.status(400).json({ error: data.description || 'Failed to create invoice' });
    return res.status(200).json({ invoiceUrl: data.result });
  } catch {
    return res.status(500).json({ error: 'Internal server error' });
  }
}
