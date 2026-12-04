import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Services from './components/Services'
import Projects from './components/Projects'
import About from './components/About'
import Contact from './components/Contact'
import Footer from './components/Footer'
import ChatWindow from './components/ChatWindow'
import { specById } from './data'

const DEMO_IDS = ['real-estate', 'education', 'retail']

export default function App() {
  const [demo, setDemo] = useState(null)
  const [leads, setLeads] = useState([])

  // route the three demo assistants off the URL hash (#real-estate, …)
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.replace('#', '')
      setDemo(DEMO_IDS.includes(h) ? h : null)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  // reveal-on-scroll, only while the portfolio (not a demo) is shown
  useEffect(() => {
    if (demo) return
    const els = document.querySelectorAll('[data-reveal]')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target) }
      }),
      { threshold: 0.12 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [demo])

  if (demo) {
    return (
      <ChatWindow
        key={demo}
        spec={specById[demo]}
        leads={leads}
        onLead={(l) => setLeads((p) => [l, ...p])}
        onBack={() => { window.location.hash = 'projects' }}
      />
    )
  }

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Projects />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
