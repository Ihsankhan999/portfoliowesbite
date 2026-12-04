// ─────────────────────────────────────────────────────────────
//  Generic conversation engine.
//  Industry logic lives in the spec objects (src/data/*). This file
//  is the reusable "brain": it routes intents, runs the search a spec
//  defines, and drives the multi-step booking/lead-capture flow.
// ─────────────────────────────────────────────────────────────
import { has, score } from './nlu'

export function createEngine(spec) {
  const uid = () => Math.random().toString(36).slice(2, 9)

  const botMsg = (payload) => ({
    id: uid(),
    role: 'assistant',
    ts: Date.now(),
    ...(typeof payload === 'string' ? { text: payload } : payload),
  })

  const initialState = () => ({ booking: null, context: {} })

  const welcome = () => ([
    botMsg({ text: spec.welcome, chips: spec.chips }),
  ])

  // Begin the booking / lead-capture flow
  function startBooking(state, prefill = {}) {
    state.booking = { step: 0, data: { ...prefill } }
    const field = spec.booking.fields[0]
    return [
      botMsg(spec.booking.intro),
      botMsg(field.question),
    ]
  }

  // Handle one answer inside the booking flow
  function advanceBooking(state, text) {
    const b = state.booking
    const field = spec.booking.fields[b.step]
    const value = field.parse ? field.parse(text) : text.trim()

    if (field.validate && !field.validate(value)) {
      return { messages: [botMsg(field.retry || `Sorry, that doesn't look right. ${field.question}`)] }
    }
    b.data[field.key] = value

    // advance to next unfilled field
    let next = b.step + 1
    while (next < spec.booking.fields.length && b.data[spec.booking.fields[next].key] != null) next++

    if (next < spec.booking.fields.length) {
      b.step = next
      return { messages: [botMsg(spec.booking.fields[next].question)] }
    }

    // complete → build the lead
    const lead = {
      id: uid(),
      industry: spec.id,
      industryName: spec.name,
      at: new Date().toISOString(),
      fields: { ...b.data },
      summary: spec.booking.summary(b.data),
    }
    state.booking = null
    return { messages: [botMsg(spec.booking.success(b.data))], lead }
  }

  // Pick the best-matching intent
  function routeIntent(text) {
    let best = null
    let bestScore = 0
    for (const intent of spec.intents) {
      const s = intent.keywords ? score(text, intent.keywords) : 0
      if (s > bestScore) { bestScore = s; best = intent }
    }
    return bestScore > 0 ? best : null
  }

  function respond(state, text) {
    // 1) currently collecting booking details
    if (state.booking) {
      // allow bailing out
      if (has(text, ['cancel', 'stop', 'never mind', 'nevermind'])) {
        state.booking = null
        return { messages: [botMsg('No problem — cancelled. Anything else I can help with?')] }
      }
      return advanceBooking(state, text)
    }

    // 2) explicit booking trigger
    if (has(text, spec.booking.trigger)) {
      return { messages: startBooking(state, spec.booking.prefillFrom ? spec.booking.prefillFrom(text, state) : {}) }
    }

    // 3) route to an intent handler
    const intent = routeIntent(text)
    const api = {
      text,
      data: spec.dataset,
      state,
      botMsg,
      startBooking: (prefill) => startBooking(state, prefill),
    }
    if (intent) {
      const out = intent.run(api)
      return { messages: Array.isArray(out) ? out : [out] }
    }

    // 4) fallback
    return { messages: [botMsg({ text: spec.fallback, chips: spec.chips })] }
  }

  return { spec, initialState, welcome, respond, botMsg }
}
