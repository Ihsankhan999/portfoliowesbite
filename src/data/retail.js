import { extractName, extractEmail, extractPhone, extractPrice, matchOne, has } from '../engine/nlu'

const aud = (n) => '$' + n.toLocaleString('en-AU')

const products = [
  { id: 'p1', name: 'AeroBuds Pro', category: 'audio', price: 149, inStock: true, delivery: '2–3 days', blurb: 'Wireless earbuds with active noise cancelling.', specs: ['ANC', '28h battery', 'USB-C'] },
  { id: 'p2', name: 'SoundWave Speaker', category: 'audio', price: 89, inStock: true, delivery: '2–3 days', blurb: 'Portable Bluetooth speaker, waterproof.', specs: ['IPX7', '12h battery', 'Deep bass'] },
  { id: 'p3', name: 'VoltCharge 20K', category: 'power', price: 55, inStock: true, delivery: 'Next day', blurb: '20,000mAh fast power bank.', specs: ['65W PD', 'Dual USB-C', 'Laptop-capable'] },
  { id: 'p4', name: 'LumaDesk Lamp', category: 'home', price: 69, inStock: false, delivery: 'Restock ~1 wk', blurb: 'Smart LED desk lamp with app control.', specs: ['Dimmable', 'Timer', 'USB port'] },
  { id: 'p5', name: 'BrewMate Kettle', category: 'home', price: 99, inStock: true, delivery: '2–3 days', blurb: 'Gooseneck temperature-control kettle.', specs: ['Variable temp', '1L', 'Keep-warm'] },
  { id: 'p6', name: 'FitTrack Band 5', category: 'wearable', price: 129, inStock: true, delivery: 'Next day', blurb: 'Fitness band with heart-rate & sleep tracking.', specs: ['AMOLED', 'GPS', '14-day battery'] },
  { id: 'p7', name: 'ClearView Webcam', category: 'tech', price: 79, inStock: true, delivery: '2–3 days', blurb: '1080p webcam with privacy shutter.', specs: ['1080p60', 'Auto-light', 'Clip mount'] },
]

const catMap = {
  audio: ['headphone', 'headphones', 'earbud', 'earbuds', 'speaker', 'audio', 'music', 'sound'],
  power: ['power bank', 'powerbank', 'charger', 'charge', 'battery'],
  home: ['lamp', 'kettle', 'home', 'kitchen', 'desk'],
  wearable: ['watch', 'band', 'fitness', 'tracker', 'wearable'],
  tech: ['webcam', 'camera', 'tech', 'computer'],
}

function searchProducts(text) {
  const cat = matchOne(text, catMap)
  const maxPrice = /under|below|less than|budget|max|cheap/.test(text.toLowerCase()) ? extractPrice(text) : null
  let results = products.filter((p) => {
    if (cat && p.category !== cat) return false
    if (maxPrice && p.price > maxPrice) return false
    return true
  })
  if (!cat && !maxPrice) {
    // direct name match?
    const named = products.filter((p) => text.toLowerCase().includes(p.name.toLowerCase().split(' ')[0].toLowerCase()))
    if (named.length) results = named
  }
  results = results.sort((a, b) => a.price - b.price).slice(0, 3)
  return { results, cat, maxPrice }
}

const toCard = (p) => ({
  title: p.name,
  subtitle: p.blurb,
  price: aud(p.price),
  meta: [p.inStock ? '✓ In stock' : '⏳ ' + p.delivery, p.inStock ? p.delivery : 'Backorder'],
  tags: p.specs,
})

export const retailSpec = {
  id: 'retail',
  name: 'Shop Assistant',
  emoji: '🛍️',
  accent: '#f472b6',
  tagline: 'Bright Living — Home & Tech',
  welcome:
    "Hey! 👋 Welcome to Bright Living. I can help you find the right product, check stock and delivery, and place an order or arrange a callback. What are you shopping for?",
  chips: ['Show me headphones', 'Something under $100', 'Is the desk lamp in stock?', 'Place an order'],
  dataset: products,
  fallback:
    "I can recommend products, check stock and delivery, or take an order. Try “headphones under $150” or ask about a product by name.",

  intents: [
    {
      name: 'greeting',
      keywords: ['hi', 'hello', 'hey', 'good morning'],
      run: ({ botMsg }) => botMsg({ text: "Hi! What are you after today — audio, home gadgets, wearables, or something else? I can also check stock or take an order.", chips: ['Show bestsellers', 'Something under $100'] }),
    },
    {
      name: 'search',
      keywords: ['headphone', 'headphones', 'earbud', 'earbuds', 'speaker', 'power bank', 'charger', 'lamp', 'kettle', 'watch', 'band', 'fitness', 'webcam', 'show', 'recommend', 'looking', 'under', 'buy', 'cheap', 'gift', 'bestseller', 'bestsellers', 'audio'],
      run: ({ text, botMsg }) => {
        const { results, cat, maxPrice } = searchProducts(text)
        if (results.length === 0) {
          return botMsg({ text: "Hmm, nothing matched that exactly. We stock audio, power banks, home gadgets, wearables and webcams. Want to see what's under a certain price?", chips: ['Something under $100', 'Show all audio'] })
        }
        const bits = []
        if (cat) bits.push(cat)
        if (maxPrice) bits.push('under ' + aud(maxPrice))
        const intro = bits.length ? `Here's what we've got (${bits.join(', ')}):` : "Here are a few popular picks:"
        return botMsg({ text: intro, cards: results.map(toCard), chips: ['Place an order', 'Delivery times?'] })
      },
    },
    {
      name: 'stock',
      keywords: ['stock', 'in stock', 'available', 'availability', 'have', 'got'],
      run: ({ text, botMsg }) => {
        const { results } = searchProducts(text)
        if (results.length) {
          const p = results[0]
          return botMsg({ text: p.inStock ? `Yes — the ${p.name} is in stock and ships ${p.delivery}. Want me to place an order?` : `The ${p.name} is currently out of stock (${p.delivery}). I can take a pre-order or notify you when it's back.`, chips: ['Place an order', 'Show similar'] })
        }
        return botMsg({ text: "Which product would you like me to check? You can name it or tell me the category.", chips: ['Show me headphones', 'Something under $100'] })
      },
    },
    {
      name: 'delivery',
      keywords: ['delivery', 'deliver', 'shipping', 'ship', 'postage', 'how long', 'arrive'],
      run: ({ botMsg }) => botMsg({ text: "We ship Australia-wide. Most items arrive in 2–3 business days, and in-stock tech ships next day. Free shipping over $100. Want to order something?", chips: ['Place an order', 'Show bestsellers'] }),
    },
    {
      name: 'hours',
      keywords: ['hours', 'open', 'close', 'where', 'store', 'location', 'address'],
      run: ({ botMsg }) => botMsg({ text: "Our store is open Mon–Sat 9am–6pm, and the online shop never closes (that's where I come in 😊). Can I help you find something?", chips: ['Show bestsellers', 'Place an order'] }),
    },
    {
      name: 'contact',
      keywords: ['call', 'callback', 'speak', 'human', 'contact', 'phone', 'email', 'help me'],
      run: ({ botMsg }) => botMsg({ text: "No problem — I can arrange a callback from our team. I'll just need a couple of details.", chips: ['Place an order'] }),
    },
  ],

  booking: {
    trigger: ['order', 'buy', 'purchase', 'checkout', 'pre-order', 'preorder', 'callback', 'call me', 'reserve'],
    intro: { text: "Great choice — let's sort that out. I'll grab a few details to place your order / callback. 📋" },
    prefillFrom: () => ({}),
    fields: [
      { key: 'name', label: 'Name', question: "What's your name?", parse: (t) => extractName(t) || t.trim(), validate: (v) => v && v.length > 1 },
      { key: 'contact', label: 'Contact', question: 'Best email or phone to confirm your order?', parse: (t) => extractEmail(t) || extractPhone(t) || t.trim(), validate: (v) => extractEmail(v) || /\d{7,}/.test(v), retry: 'I need an email or phone to confirm the order — could you type it again?' },
      { key: 'item', label: 'Item', question: 'Which product would you like? (name is fine)' },
      { key: 'fulfilment', label: 'Pickup or delivery', question: 'Pickup in-store or delivery?' },
    ],
    summary: (d) => `Order/callback — ${d.item} (${d.fulfilment}) · ${d.name} · ${d.contact}`,
    success: (d) =>
      `Thanks, ${d.name}! ✅ I've logged your request for the ${d.item} (${d.fulfilment}). Our team will confirm via ${d.contact} shortly. Anything else?`,
  },
}
