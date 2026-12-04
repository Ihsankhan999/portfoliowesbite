# Nuvikica — Portfolio + Live AI Assistant Demos

One React (Vite) app: the **Nuvikica** portfolio site plus three fully interactive
agentic-AI assistants, all in a single repo you deploy once.

- Portfolio: home, services, projects, about, contact.
- 🏡 Real estate assistant — property search + inspection booking
- 🎓 Education assistant — admissions Q&A + campus-tour booking
- 🛍️ Retail assistant — product recommendations + order/callback capture

Each assistant understands natural questions, searches a real dataset, answers, and runs a
multi-step lead-capture/booking flow. Open **Captured leads** inside any assistant to see
what the business owner receives.

## Run locally

```bash
npm install
npm run dev
```

## How the pieces fit

- The portfolio's **Projects** cards link to `#real-estate`, `#education`, `#retail`.
- `src/App.jsx` watches the URL hash: those three open the matching assistant full-screen;
  anything else shows the portfolio. "← Back" returns to the projects section.
- `src/config.js` — your name, email, phone, tagline.
- `src/engine/` — the shared NLU + conversation/booking engine.
- `src/data/*.js` — one spec per industry (dataset, intents, booking fields). **Customise an
  assistant for a real client here** by swapping in their listings/courses/products.

## Deploy to Vercel (once)

1. Push this folder to a GitHub repo.
2. vercel.com → **Add New → Project** → import it → **Deploy** (Vite auto-detected; the
   included `vercel.json` handles routing).
3. Your assistants are then live at:
   - `nuvikica.com/#real-estate`
   - `nuvikica.com/#education`
   - `nuvikica.com/#retail`

   Use these exact links in your cold emails.

## Turning on a real LLM (for paying clients)

The demos run in the browser so they're instant and free. To give a client genuine
GPT-powered answers:

1. The serverless function is already at `api/chat.js`.
2. In Vercel → Settings → **Environment Variables**, add `OPENAI_API_KEY`.
3. Set `USE_LLM = true` in `src/engine/llm.js` and redeploy.
4. Replace the system prompt/knowledge in `api/chat.js` with the client's real data.

The API key stays server-side — never exposed in the browser.

---
Built by Ihsan Ullah · Nuvikica · ihsankhattak771@gmail.com
