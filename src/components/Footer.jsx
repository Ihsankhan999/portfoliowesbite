import { site } from '../config'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="brand" style={{ fontSize: '1.05rem' }}>
          <span className="brand-mark" style={{ width: 26, height: 26, fontSize: '0.9rem' }}>N</span>
          {site.brand}
        </div>
        <div>© {new Date().getFullYear()} {site.brand} · {site.owner}</div>
      </div>
    </footer>
  )
}
