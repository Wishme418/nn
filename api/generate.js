// api/generate.js — Vercel Serverless Function
// This file runs on Vercel's servers, so your API key is NEVER sent to the browser.

export default async function handler(req, res) {
  // ── CORS headers (allows your frontend to call this) ──────────────────────
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { type, subject, dogName, vibe, query } = req.body || {};

  // ── Validate input ────────────────────────────────────────────────────────
  if (!type) return res.status(400).json({ error: 'Missing type' });

  // ── Read API key from Vercel Environment Variable (never exposed to browser)
  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'API key not configured on server' });
  }

  try {
    let prompt = '';
    let system = '';

    // ── Route to the right prompt based on request type ───────────────────
    if (type === 'meme') {
      // Generate meme top/bottom text
      if (!subject || !dogName || !vibe)
        return res.status(400).json({ error: 'Missing subject, dogName, or vibe' });

      system = `You create meme captions for dog photos. Respond ONLY with valid JSON, no markdown, no backticks:
{"topText":"TOP CAPTION","bottomText":"BOTTOM CAPTION"}
Rules:
- Top text: setup (max 12 words), ALL CAPS encouraged
- Bottom text: punchline (max 12 words), ALL CAPS encouraged
- Use dog internet slang naturally: bork, henlo, hooman, woofer, pupper, doggo, much, very, such, wow
- Be genuinely funny — classic viral meme energy
- Match the assigned vibe perfectly
- Each meme must feel completely fresh`;
      prompt = `Subject: "${subject}". Dog breed: ${dogName}. Assigned vibe: "${vibe}". Make a hilarious meme. JSON only.`;

    } else if (type === 'vibes') {
      // Generate comedic vibe list
      system = `You generate meme vibe styles for a dog meme generator.
Respond ONLY with a JSON array of 14 short, funny, distinct comedic vibe descriptions (max 6 words each).
No markdown, no backticks, just the raw JSON array.
Make them varied, hilarious, and creative. Each should feel like a distinct comedic angle.`;
      prompt = 'Generate 14 fresh, varied, funny meme vibes for a dog character. JSON array only.';

    } else if (type === 'suggestions') {
      // Generate subject suggestions
      if (!query) return res.status(400).json({ error: 'Missing query' });

      system = `You suggest academic/fun subjects for a meme generator based on user input.
Respond ONLY with a JSON array of 6 subject suggestions (strings, max 4 words each).
Include an emoji prefix. No markdown, no backticks.
Example: ["🔬 Quantum Physics","🧬 DNA Editing","⚛️ Nuclear Fusion"]`;
      prompt = `User typed: "${query}". Suggest 6 relevant subjects. JSON array only.`;

    } else {
      return res.status(400).json({ error: `Unknown type: ${type}` });
    }

    // ── Call Anthropic API from the server ────────────────────────────────
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: type === 'meme' ? 250 : 400,
        system,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!anthropicRes.ok) {
      const err = await anthropicRes.json();
      return res.status(anthropicRes.status).json({ error: err.error?.message || 'Anthropic API error' });
    }

    const data = await anthropicRes.json();
    const text = data.content.map(b => b.text || '').join('').trim().replace(/```json|```/g, '').trim();

    // Parse and return clean JSON
    const parsed = JSON.parse(text);
    return res.status(200).json({ result: parsed });

  } catch (err) {
    console.error('Handler error:', err);
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
