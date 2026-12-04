import { extractBeds, extractBudget, extractName, extractPhone, matchOne, has } from '../engine/nlu'

const aud = (n) => '$' + n.toLocaleString('en-AU')

const listings = [
  { id: 'r1', title: 'Riverfront Apartment', type: 'apartment', suburb: 'New Farm', beds: 2, baths: 2, car: 1, price: 695000, features: ['River views', 'Pool', 'Secure parking'] },
  { id: 'r2', title: 'Queenslander Family Home', type: 'house', suburb: 'Paddington', beds: 4, baths: 2, car: 2, price: 1250000, features: ['Character home', 'Deck', 'Big backyard'] },
  { id: 'r3', title: 'Modern City Unit', type: 'unit', suburb: 'Fortitude Valley', beds: 1, baths: 1, car: 1, price: 445000, features: ['Walk to city', 'Gym', 'Rooftop'] },
  { id: 'r4', title: 'Suburban House', type: 'house', suburb: 'Chermside', beds: 3, baths: 2, car: 2, price: 820000, features: ['Quiet street', 'Solar', 'Near schools'] },
  { id: 'r5', title: 'Townhouse', type: 'townhouse', suburb: 'Toowong', beds: 3, baths: 2, car: 1, price: 760000, features: ['Low maintenance', 'Courtyard', 'Near uni'] },
  { id: 'r6', title: 'First-Home Unit', type: 'unit', suburb: 'Springfield', beds: 2, baths: 1, car: 1, price: 399000, features: ['Great value', 'Near rail', 'Pet friendly'] },
  { id: 'r7', title: 'Executive House', type: 'house', suburb: 'Bulimba', beds: 5, baths: 3, car: 2, price: 1850000, features: ['Luxury', 'Pool', 'Home office'] },
  { id: 'r8', title: 'Garden Apartment', type: 'apartment', suburb: 'South Brisbane', beds: 2, baths: 2, car: 1, price: 640000, features: ['Near South Bank', 'Balcony', 'Concierge'] },
]

const suburbMap = Object.fromEntries(listings.map((l) => [l.suburb, [l.suburb]]))
const typeMap = { house: ['house', 'home', 'queenslander'], apartment: ['apartment', 'flat'], unit: ['unit'], townhouse: ['townhouse', 'town house'] }

function searchListings(text) {
  const beds = extractBeds(text)
  const budget = extractBudget(text)
  const type = matchOne(text, typeMap)
  const suburb = matchOne(text, suburbMap)

  let results = listings.filter((l) => {
    if (beds && l.beds < beds) return false
    if (budget && l.price > budget) return false
    if (type && l.type !== type) return false
    if (suburb && l.suburb !== suburb) return false
    return true
  })
  // sort cheapest first for a "value" feel
  results = results.sort((a, b) => a.price - b.price).slice(0, 3)

  const filters = []
  if (beds) filters.push(`${beds}+ bed`)
  if (type) filters.push(type)
  if (suburb) filters.push(`in ${suburb}`)
  if (budget) filters.push(`under ${aud(budget)}`)

  return { results, filters }
}

const toCard = (l) => ({
  title: l.title,
  subtitle: `${l.suburb} · ${l.type}`,
  price: aud(l.price),
  meta: [`${l.beds} bed`, `${l.baths} bath`, `${l.car} car`],
  tags: l.features,
})

export const realEstateSpec = {
  id: 'real-estate',
  name: 'Real Estate Assistant',
  emoji: '🏡',
  accent: '#8b5cf6',
  tagline: 'Harbourline Realty — Brisbane',
  welcome:
    "Hi! 👋 I'm the Harbourline Realty assistant. I can help you find a property, answer questions, and book an inspection — any time, day or night. What are you after?",
  chips: ['3 bed house under $900k', 'Apartments in New Farm', 'Book an inspection', 'What areas do you cover?'],
  dataset: listings,
  fallback:
    "I can help you search our listings, tell you about a property, or book an inspection. Try something like “2 bedroom apartment under $700k”.",

  intents: [
    {
      name: 'greeting',
      keywords: ['hi', 'hello', 'hey', 'good morning', 'good afternoon'],
      run: ({ botMsg, spec }) => botMsg({ text: "Hi there! Are you looking to buy, or would you like to book an inspection? Tell me what you need — e.g. “3 bed house in Chermside”.", chips: ['3 bed house under $900k', 'Book an inspection'] }),
    },
    {
      name: 'search',
      keywords: ['property', 'properties', 'house', 'home', 'apartment', 'unit', 'townhouse', 'buy', 'buying', 'looking', 'bed', 'bedroom', 'under', 'budget', 'show', 'find', 'new farm', 'chermside', 'toowong', 'bulimba', 'springfield', 'paddington', 'valley', 'south brisbane'],
      run: ({ text, botMsg }) => {
        const { results, filters } = searchListings(text)
        if (results.length === 0) {
          return botMsg({ text: "I couldn't find a match for that exactly. Want to widen the budget or try a different suburb? I cover New Farm, Paddington, Chermside, Toowong, Bulimba, Springfield, the Valley and South Brisbane.", chips: ['Show all under $700k', 'Book an inspection'] })
        }
        const lead = filters.length ? `Here's what I found (${filters.join(', ')}):` : "Here are a few you might like:"
        return botMsg({ text: lead, cards: results.map(toCard), chips: ['Book an inspection', 'Tell me about the first one'] })
      },
    },
    {
      name: 'finance',
      keywords: ['afford', 'finance', 'mortgage', 'deposit', 'stamp duty', 'loan', 'first home'],
      run: ({ botMsg }) => botMsg({ text: "Great question. We work with mortgage brokers who can give you a free borrowing estimate and first-home-buyer grant info. I can have one of our agents call you — want me to set that up?", chips: ['Yes, book a call', 'Show me listings first'] }),
    },
    {
      name: 'areas',
      keywords: ['area', 'areas', 'suburb', 'suburbs', 'where', 'location', 'cover', 'neighbourhood'],
      run: ({ botMsg }) => botMsg({ text: "We list across inner and north Brisbane: New Farm, Paddington, Bulimba, South Brisbane, Fortitude Valley, Toowong, Chermside and Springfield. Which suburb interests you?", chips: ['Listings in New Farm', 'Listings in Chermside'] }),
    },
    {
      name: 'contact',
      keywords: ['agent', 'call me', 'speak', 'human', 'contact', 'phone', 'email', 'talk to'],
      run: ({ botMsg }) => botMsg({ text: "Of course — I can get an agent to call you back. I'll just grab a couple of details.", chips: ['Book an inspection'] }),
    },
  ],

  booking: {
    trigger: ['book', 'inspection', 'viewing', 'appointment', 'schedule', 'visit', 'see it', 'call me back', 'book a call'],
    intro: { text: "Perfect — let's get that booked. I'll just need a few quick details. 📋" },
    prefillFrom: () => ({}),
    fields: [
      { key: 'name', label: 'Name', question: "What's your name?", parse: (t) => extractName(t) || t.trim(), validate: (v) => v && v.length > 1 },
      { key: 'phone', label: 'Phone', question: 'Best phone number to reach you?', parse: (t) => extractPhone(t) || t.trim(), validate: (v) => extractPhone(v) || /\d{7,}/.test(v), retry: 'That number looks incomplete — what phone number can the agent call you on?' },
      { key: 'property', label: 'Property', question: 'Which property or suburb are you interested in?' },
      { key: 'time', label: 'Preferred time', question: 'And when suits you for the inspection? (e.g. Saturday morning)' },
    ],
    summary: (d) => `Inspection — ${d.property} · ${d.name} · ${d.phone} · ${d.time}`,
    success: (d) =>
      `All done, ${d.name}! ✅ I've booked an inspection request for ${d.property} (${d.time}). An agent will confirm on ${d.phone} shortly. Anything else I can help with?`,
  },
}
