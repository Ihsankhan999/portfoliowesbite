import { site } from '../config'

export default function Contact() {
  const phoneHref = '+' + site.phone.replace(/[^\d]/g, '')
  const waHref = 'https://wa.me/' + site.phone.replace(/[^\d]/g, '')

  return (
    <section className="section" id="contact">
      <div className="container">
        <div className="contact-wrap reveal" data-reveal>
          <div className="glow" />
          <div className="contact-inner">
            <p className="eyebrow">Get in touch</p>
            <h2 className="section-title">Ready to put an AI assistant to work?</h2>
            <p className="section-sub" style={{ margin: '0 auto' }}>
              Tell me about your business and I’ll build a working demo tuned to it — usually within a few days.
              Free first consult, no obligation.
            </p>
            <div className="contact-methods">
              <a className="contact-method" href={`mailto:${site.email}`}>
                <span>✉️</span> {site.email}
              </a>
              <a className="contact-method" href={`tel:${phoneHref}`}>
                <span>📞</span> {site.phone}
              </a>
              <a className="contact-method" href={waHref} target="_blank" rel="noreferrer">
                <span>💬</span> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
