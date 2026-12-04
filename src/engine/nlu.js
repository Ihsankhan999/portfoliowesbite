// ─────────────────────────────────────────────────────────────
//  Lightweight NLU helpers shared by every assistant.
//  These do the "understanding" in the browser demo. In production
//  this layer is swapped for a real LLM call (see src/engine/llm.js).
// ─────────────────────────────────────────────────────────────

export const norm = (s = '') => s.toLowerCase().trim()

// true if the text contains any of the given words/phrases
export function has(text, words) {
  const t = norm(text)
  return words.some((w) => t.includes(norm(w)))
}

// score = number of matching keywords (used to rank intents)
export function score(text, words) {
  const t = norm(text)
  return words.reduce((n, w) => (t.includes(norm(w)) ? n + 1 : n), 0)
}

// number of bedrooms: "3 bed", "3-bedroom", "3br"
export function extractBeds(text) {
  const m = norm(text).match(/(\d+)\s*(?:\+)?\s*(?:bed|bedroom|br\b)/)
  return m ? parseInt(m[1], 10) : null
}

// budget: "under 600k", "below $600,000", "max 1.2m", "$750000"
// Strips bedroom/bath/car counts first so "3 bed ... under $900k" reads 900k, not 3.
export function extractBudget(text) {
  let t = norm(text).replace(/,/g, '')
  t = t.replace(/\d+\s*\+?\s*(?:bed|bedroom|br|bath|bathroom|ba|car|garage)\w*/g, ' ')
  // A number only counts as a budget if it has $, a k/m unit, or a budget keyword.
  const patterns = [
    /\$\s*(\d+(?:\.\d+)?)\s*(k|m|million|thousand)?/,
    /(?:under|below|less than|max|up to|budget|around|about|price)\s*\$?\s*(\d+(?:\.\d+)?)\s*(k|m|million|thousand)?/,
    /(\d+(?:\.\d+)?)\s*(k|m|million|thousand)\b/,
  ]
  for (const re of patterns) {
    const m = t.match(re)
    if (!m) continue
    let n = parseFloat(m[1])
    const unit = m[2]
    if (unit === 'k' || unit === 'thousand') n *= 1_000
    else if (unit === 'm' || unit === 'million') n *= 1_000_000
    if (n >= 1000) return Math.round(n)
  }
  return null
}

// a price number for retail ("under $200")
export function extractPrice(text) {
  const t = norm(text).replace(/,/g, '')
  const m = t.match(/\$?\s*(\d+(?:\.\d+)?)\s*(k)?/)
  if (!m) return null
  let n = parseFloat(m[1])
  if (m[2] === 'k') n *= 1000
  return n
}

export function extractEmail(text) {
  const m = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)
  return m ? m[0] : null
}

// AU + international-ish phone grab
export function extractPhone(text) {
  const m = text.replace(/[^\d+]/g, ' ').match(/\+?\d[\d ]{7,}\d/)
  return m ? m[0].replace(/\s+/g, '') : null
}

// crude "my name is X" / "I'm X" / bare 1-3 word name
export function extractName(text) {
  const t = text.trim()
  let m = t.match(/(?:my name is|i am|i'm|this is|it's|name:?)\s+([a-z][a-z'. -]{1,40})/i)
  if (m) return titleCase(m[1].trim())
  // if it's just a short alphabetic string, treat as a name
  if (/^[a-z][a-z'. -]{1,40}$/i.test(t) && t.split(/\s+/).length <= 3) return titleCase(t)
  return null
}

export function titleCase(s) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase())
}

// match a known keyword from a list, return the canonical value
export function matchOne(text, map) {
  const t = norm(text)
  for (const [key, aliases] of Object.entries(map)) {
    if (aliases.some((a) => t.includes(norm(a)))) return key
  }
  return null
}
