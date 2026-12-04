export default function LeadsDrawer({ spec, leads, onClose }) {
  const fmt = (iso) => new Date(iso).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <h3>Captured leads</h3>
            <p>What {spec.tagline} receives automatically</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {leads.length === 0 ? (
          <div className="drawer-empty">
            <div className="de-emoji">📥</div>
            <p>No leads captured yet.</p>
            <span>Complete a booking in the chat and it will appear here instantly — just like the business owner would see it.</span>
          </div>
        ) : (
          <div className="lead-list">
            {leads.map((l) => (
              <div className="lead-card" key={l.id}>
                <div className="lead-top">
                  <span className="lead-badge">New lead</span>
                  <span className="lead-time">{fmt(l.at)}</span>
                </div>
                <table className="lead-table">
                  <tbody>
                    {Object.entries(l.fields).map(([k, v]) => (
                      <tr key={k}>
                        <td className="lk">{k}</td>
                        <td className="lv">{String(v)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}

        <div className="drawer-foot">
          In production these leads are emailed to the business and pushed to their CRM in real time.
        </div>
      </aside>
    </div>
  )
}
