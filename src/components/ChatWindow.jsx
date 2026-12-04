import { useEffect, useMemo, useRef, useState } from 'react'
import { createEngine } from '../engine/assistant'
import { USE_LLM, askLLM } from '../engine/llm'
import LeadsDrawer from './LeadsDrawer'

function Cards({ cards }) {
  return (
    <div className="msg-cards">
      {cards.map((c, i) => (
        <div className="result-card" key={i}>
          <div className="rc-top">
            <span className="rc-title">{c.title}</span>
            {c.price && <span className="rc-price">{c.price}</span>}
          </div>
          {c.subtitle && <div className="rc-sub">{c.subtitle}</div>}
          {c.meta && (
            <div className="rc-meta">
              {c.meta.map((m, j) => <span className="rc-badge" key={j}>{m}</span>)}
            </div>
          )}
          {c.tags && (
            <div className="rc-tags">
              {c.tags.map((t, j) => <span className="rc-tag" key={j}>{t}</span>)}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function ChatWindow({ spec, leads, onLead, onBack }) {
  const engine = useMemo(() => createEngine(spec), [spec])
  const stateRef = useRef(engine.initialState())
  const [messages, setMessages] = useState(() => engine.welcome())
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [showLeads, setShowLeads] = useState(false)
  const scrollRef = useRef(null)

  const myLeads = leads.filter((l) => l.industry === spec.id)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, typing])

  async function handleSend(raw) {
    const text = (raw ?? input).trim()
    if (!text || typing) return
    setInput('')
    const userMsg = { id: Math.random().toString(36).slice(2), role: 'user', text }
    setMessages((m) => [...m, userMsg])
    setTyping(true)

    // small, natural delay
    await new Promise((r) => setTimeout(r, 450 + Math.random() * 350))

    try {
      let out
      if (USE_LLM) {
        const reply = await askLLM({ industry: spec.id, messages: [{ role: 'user', content: text }] })
        out = { messages: [{ ...engine.botMsg(reply) }] }
      } else {
        out = engine.respond(stateRef.current, text)
      }
      setMessages((m) => [...m, ...out.messages])
      if (out.lead) onLead(out.lead)
    } catch (e) {
      setMessages((m) => [...m, { id: 'e' + Date.now(), role: 'assistant', text: 'Sorry, something went wrong. Please try again.' }])
    } finally {
      setTyping(false)
    }
  }

  return (
    <div className="chat" style={{ '--accent': spec.accent }}>
      <header className="chat-head">
        <button className="icon-btn" onClick={onBack} aria-label="Back">←</button>
        <div className="chat-id">
          <span className="chat-emoji">{spec.emoji}</span>
          <div>
            <div className="chat-name">{spec.name}</div>
            <div className="chat-tag"><span className="online" /> {spec.tagline}</div>
          </div>
        </div>
        <button className="leads-btn" onClick={() => setShowLeads(true)}>
          Captured leads
          {myLeads.length > 0 && <span className="leads-count">{myLeads.length}</span>}
        </button>
      </header>

      <div className="chat-body" ref={scrollRef}>
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.role}`}>
            {m.role === 'assistant' && <span className="avatar">{spec.emoji}</span>}
            <div className="bubble">
              {m.text && <div className="bubble-text">{m.text}</div>}
              {m.cards && <Cards cards={m.cards} />}
              {m.chips && (
                <div className="chips">
                  {m.chips.map((c, i) => (
                    <button className="chip-btn" key={i} onClick={() => handleSend(c)}>{c}</button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {typing && (
          <div className="msg assistant">
            <span className="avatar">{spec.emoji}</span>
            <div className="bubble"><div className="dots"><span /><span /><span /></div></div>
          </div>
        )}
      </div>

      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); handleSend() }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message…"
          aria-label="Message"
        />
        <button type="submit" className="send-btn" disabled={!input.trim() || typing} aria-label="Send">→</button>
      </form>

      <div className="chat-note">
        Demo assistant · runs in your browser · <span>powered by Nuvikica</span>
      </div>

      {showLeads && <LeadsDrawer spec={spec} leads={myLeads} onClose={() => setShowLeads(false)} />}
    </div>
  )
}
