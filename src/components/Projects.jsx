const projects = [
  {
    id: 'real-estate',
    tag: 'Real Estate',
    icon: '🏡',
    cls: 'ph-realestate',
    title: 'Property Enquiry & Viewing Assistant',
    desc: 'Answers questions about listings, matches buyers to properties, and books viewings — capturing every lead that lands on an agency site after hours.',
    tags: ['Lead capture', 'Booking', 'Search'],
  },
  {
    id: 'education',
    tag: 'Schools & Universities',
    icon: '🎓',
    cls: 'ph-education',
    title: 'Admissions & Enquiry Assistant',
    desc: 'Handles prospective-student and parent questions on courses, fees, and deadlines, and books campus tours — easing the load on admissions staff.',
    tags: ['Admissions FAQ', 'Tour booking', '24/7'],
  },
  {
    id: 'retail',
    tag: 'Shops & Retail',
    icon: '🛍️',
    cls: 'ph-retail',
    title: 'Shop Assistant & Order Helper',
    desc: 'Recommends products, answers stock and delivery questions, and captures orders or callbacks — turning browsers into buyers.',
    tags: ['Product search', 'Orders', 'Support'],
  },
]

export default function Projects() {
  return (
    <section className="section" id="projects" style={{ background: 'var(--bg-2)' }}>
      <div className="container">
        <div className="reveal" data-reveal>
          <p className="eyebrow">Live demos</p>
          <h2 className="section-title">Try the assistants yourself</h2>
          <p className="section-sub">
            Working demos built for three industries. Open one, ask it anything, and watch it
            book and capture a lead end to end.
          </p>
        </div>

        <div className="grid grid-3" style={{ marginTop: 44 }}>
          {projects.map((p) => (
            <div className="project-card reveal" data-reveal key={p.id}>
              <div className={`project-head ${p.cls}`}>{p.icon}</div>
              <div className="project-body">
                <span className="project-tag">{p.tag}</span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
                <div className="project-tags">
                  {p.tags.map((t) => <span className="chip" key={t}>{t}</span>)}
                </div>
                <a href={`#${p.id}`} className="project-link">Open live demo →</a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
