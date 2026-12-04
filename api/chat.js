// ─────────────────────────────────────────────────────────────
//  Vercel Serverless Function — real LLM backend (optional).
//
//  Enables genuine GPT-powered responses for a client deployment.
//  The API key stays server-side, never in the browser.
//
//  SETUP
//  1. In Vercel → Project → Settings → Environment Variables, add:
//        OPENAI_API_KEY = sk-...        (or your provider's key)
//  2. Set USE_LLM = true in src/engine/llm.js and redeploy.
//  3. Replace the KNOWLEDGE map below with the client's real data
//     (listings, courses, products) so answers are grounded.
//
//  This is a minimal reference implementation — adapt the provider
//  call to OpenAI, Anthropic, or any LLM you prefer.
// ─────────────────────────────────────────────────────────────

const KNOWLEDGE = {
  'real-estate': 'You are a helpful real-estate assistant. Answer questions about listings, qualify buyers, and offer to book viewings. Always collect the lead\'s name and phone number.',
  education: 'You are an admissions assistant for a college. Answer questions about programs, fees, and deadlines, and offer to book a campus tour. Collect the enquirer\'s name and email.',
  retail: 'You are a shop assistant. Recommend products, answer stock and delivery questions, and capture orders or callback requests with name and contact.',
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { industry, messages } = req.body || {}
  const system = KNOWLEDGE[industry] || 'You are a helpful business assistant.'

  try {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'system', content: system }, ...(messages || [])],
        temperature: 0.4,
      }),
    })
    const data = await r.json()
    const text = data?.choices?.[0]?.message?.content ?? 'Sorry, I had trouble responding.'
    return res.status(200).json({ reply: { text } })
  } catch (err) {
    return res.status(500).json({ error: String(err) })
  }
}
