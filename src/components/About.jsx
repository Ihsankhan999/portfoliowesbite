import { site } from '../config'

const creds = [
  { icon: '🧠', title: 'AI/ML Engineer', sub: 'Agentic & generative AI, LLMs, RAG systems' },
  { icon: '📄', title: 'Published AI Researcher', sub: 'First-author work on LLM & knowledge-graph systems' },
  { icon: '🎓', title: 'Former Visiting Lecturer', sub: 'Computer Science — taught & mentored at university level' },
  { icon: '⚛️', title: 'Front-End Developer', sub: 'React, Next.js & modern web — production experience' },
]

export default function About() {
  return (
    <section className="section" id="about">
      <div className="container">
        <div className="about-grid">
          <div className="about-text reveal" data-reveal>
            <p className="eyebrow">About</p>
            <h2 className="section-title">Built by an AI engineer, not a template</h2>
            <p>
              I’m <strong>{site.owner}</strong>, an AI/ML engineer and published researcher who builds
              agentic and generative AI systems. {site.brand} is where I bring that research-grade
              work to everyday businesses.
            </p>
            <p>
              Most “AI chatbots” are thin wrappers that break the moment a real customer asks a real
              question. I build assistants that are <strong>accurate, reliable, and genuinely useful</strong> —
              grounded in your own content, able to take real actions, and engineered to hold up in front
              of your customers.
            </p>
            <p>
              You get one person who handles everything end to end: design, build, deployment on your
              own domain, and ongoing support. No agency overhead, no handoffs.
            </p>
            <a href="#contact" className="btn btn-primary" style={{ marginTop: 10 }}>Let’s talk →</a>
          </div>

          <ul className="cred-list reveal" data-reveal>
            {creds.map((c) => (
              <li key={c.title}>
                <span className="ci">{c.icon}</span>
                <div>
                  <h4>{c.title}</h4>
                  <span>{c.sub}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
