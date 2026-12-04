import { site } from '../config'

export default function Hero() {
  return (
    <header className="hero" id="top">
      <div className="hero-blob blob-1" />
      <div className="hero-blob blob-2" />
      <div className="container hero-content">
        <div className="hero-badge">
          <span className="dot" />
          Agentic &amp; Generative AI for business
        </div>
        <h1>
          AI assistants that <span className="gradient-text">answer, book,<br />and convert</span> — around the clock.
        </h1>
        <p className="lead">
          {site.brand} builds custom agentic chatbots for real estate, education, and retail —
          assistants that reply instantly, capture every lead, and book appointments while you sleep.
        </p>
        <div className="hero-actions">
          <a href="#projects" className="btn btn-primary">See live demos →</a>
          <a href="#contact" className="btn btn-ghost">Book a free consult</a>
        </div>

        <div className="hero-stats">
          <div className="stat">
            <div className="num gradient-text">24/7</div>
            <div className="label">Instant replies</div>
          </div>
          <div className="stat">
            <div className="num gradient-text">&lt;5 days</div>
            <div className="label">To a live assistant</div>
          </div>
          <div className="stat">
            <div className="num gradient-text">100%</div>
            <div className="label">Leads captured</div>
          </div>
        </div>
      </div>
    </header>
  )
}
