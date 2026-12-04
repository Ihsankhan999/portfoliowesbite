// ─────────────────────────────────────────────────────────────
//  PRODUCTION LLM ADAPTER (optional)
//
//  The demos run fully in the browser with the rule-based engine in
//  assistant.js — great for a portfolio: instant, free, always works.
//
//  For a real client deployment you swap in a genuine LLM. Do NOT put
//  an API key in the browser. Instead deploy the serverless function in
//  /api/chat.js (included) with your key in a Vercel environment
//  variable, and point this adapter at it.
//
//  Flip USE_LLM to true once /api/chat is deployed, and the ChatWindow
//  will route messages through the LLM instead of the local engine.
// ─────────────────────────────────────────────────────────────

export const USE_LLM = false

// Calls the serverless endpoint, which holds the key and the system
// prompt (built from the industry's dataset for retrieval/grounding).
export async function askLLM({ industry, messages }) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ industry, messages }),
  })
  if (!res.ok) throw new Error('LLM request failed: ' + res.status)
  const data = await res.json()
  return data.reply // { text, ... }
}
