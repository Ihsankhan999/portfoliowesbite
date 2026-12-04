const services = [
  {
    icon: '🤖',
    title: 'Agentic Chatbots',
    desc: 'Assistants that don’t just chat — they take action: book appointments, qualify leads, update your CRM, and hand off to a human when it matters.',
  },
  {
    icon: '✨',
    title: 'Generative AI',
    desc: 'Custom GPT-powered assistants trained on your business — your listings, courses, products, FAQs — so every answer is accurate and on-brand.',
  },
  {
    icon: '📅',
    title: 'Lead Capture & Booking',
    desc: 'Every visitor becomes a captured lead. The assistant collects name, contact, and intent, then books the viewing, tour, or call automatically.',
  },
  {
    icon: '🔌',
    title: 'Custom Integrations',
    desc: 'Connect the assistant to your website, WhatsApp, email, and existing tools — deployed, hosted, and maintained end to end.',
  },
]

export default function Services() {
  return (
    <section className="section" id="services">
      <div className="container">
        <div className="reveal" data-reveal>
          <p className="eyebrow">What I build</p>
          <h2 className="section-title">AI that works like a tireless team member</h2>
          <p className="section-sub">
            Not a toy chatbot — a reliable assistant wired into how your business actually runs.
          </p>
        </div>
        <div className="grid grid-2" style={{ marginTop: 44 }}>
          {services.map((s) => (
            <div className="card reveal" data-reveal key={s.title}>
              <div className="card-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
