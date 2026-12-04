import { extractName, extractEmail, extractPhone, matchOne, has } from '../engine/nlu'

const programs = [
  { id: 'e1', name: 'Diploma of Information Technology', level: 'Diploma', duration: '1 year', fee: 'A$14,000/yr', intake: 'Feb & Jul', keywords: ['it', 'information technology', 'computing', 'software'], reqs: ['Year 12 or equivalent', 'IELTS 5.5'] },
  { id: 'e2', name: 'Bachelor of Business', level: 'Bachelor', duration: '3 years', fee: 'A$28,000/yr', intake: 'Feb, Jul & Nov', keywords: ['business', 'management', 'marketing', 'commerce'], reqs: ['Year 12 or equivalent', 'IELTS 6.0'] },
  { id: 'e3', name: 'Bachelor of Nursing', level: 'Bachelor', duration: '3 years', fee: 'A$33,000/yr', intake: 'Feb & Jul', keywords: ['nursing', 'health', 'healthcare'], reqs: ['Year 12 with science', 'IELTS 7.0'] },
  { id: 'e4', name: 'Master of Data Science', level: 'Master', duration: '2 years', fee: 'A$36,000/yr', intake: 'Feb & Jul', keywords: ['data science', 'data', 'ai', 'machine learning', 'analytics'], reqs: ["Bachelor's degree", 'IELTS 6.5'] },
  { id: 'e5', name: 'Certificate IV in English (EAP)', level: 'Certificate', duration: '6 months', fee: 'A$8,000', intake: 'Monthly', keywords: ['english', 'language', 'eap', 'foundation'], reqs: ['IELTS 4.5 or placement test'] },
]

function findProgram(text) {
  const t = text.toLowerCase()
  return programs.filter((p) => p.keywords.some((k) => t.includes(k)))
}

const toCard = (p) => ({
  title: p.name,
  subtitle: `${p.level} · ${p.duration}`,
  price: p.fee,
  meta: [`Intake: ${p.intake}`],
  tags: p.reqs,
})

export const educationSpec = {
  id: 'education',
  name: 'Admissions Assistant',
  emoji: '🎓',
  accent: '#22d3ee',
  tagline: 'Brisbane International College',
  welcome:
    "Hello! 👋 I'm the admissions assistant at Brisbane International College. I can tell you about our programs, fees and intake dates, and book you a campus tour. What would you like to know?",
  chips: ['What programs do you offer?', 'Fees for Data Science', 'Entry requirements', 'Book a campus tour'],
  dataset: programs,
  fallback:
    "I can help with programs, fees, entry requirements, intake dates, or booking a campus tour. What would you like to know?",

  intents: [
    {
      name: 'greeting',
      keywords: ['hi', 'hello', 'hey', 'good morning', 'salam', 'assalam'],
      run: ({ botMsg }) => botMsg({ text: "Hi! Are you exploring programs for yourself or a student? I can share course details, fees and intakes — or book a campus tour.", chips: ['Show all programs', 'Book a campus tour'] }),
    },
    {
      name: 'programs',
      keywords: ['program', 'programs', 'course', 'courses', 'study', 'degree', 'diploma', 'bachelor', 'master', 'offer', 'it', 'business', 'nursing', 'data', 'english'],
      run: ({ text, botMsg }) => {
        const found = findProgram(text)
        const list = found.length ? found : programs
        const intro = found.length
          ? `Here's what we offer in that area:`
          : `Here are our current programs:`
        return botMsg({ text: intro, cards: list.slice(0, 4).map(toCard), chips: ['Entry requirements', 'Book a campus tour'] })
      },
    },
    {
      name: 'fees',
      keywords: ['fee', 'fees', 'cost', 'tuition', 'price', 'how much', 'scholarship'],
      run: ({ text, botMsg }) => {
        const found = findProgram(text)
        if (found.length) {
          const p = found[0]
          return botMsg({ text: `${p.name} is ${p.fee} (${p.duration}). We also offer merit scholarships of up to 20% for strong applicants. Would you like to book a tour or speak to an advisor?`, chips: ['Book a campus tour', 'Entry requirements'] })
        }
        return botMsg({ text: "Fees range from A$8,000 for our English certificate to A$36,000/yr for the Master of Data Science. Which program are you interested in?", chips: ['Fees for Business', 'Fees for Nursing'] })
      },
    },
    {
      name: 'requirements',
      keywords: ['requirement', 'requirements', 'entry', 'eligible', 'eligibility', 'ielts', 'qualify', 'admission', 'prerequisite'],
      run: ({ text, botMsg }) => {
        const found = findProgram(text)
        if (found.length) {
          const p = found[0]
          return botMsg({ text: `For ${p.name} you'll need: ${p.reqs.join('; ')}. Shall I book you a campus tour or an advisor call?`, chips: ['Book a campus tour'] })
        }
        return botMsg({ text: "Entry requirements depend on the program — most need Year 12 (or a bachelor's for Masters) plus an IELTS score from 4.5 to 7.0. Which program did you have in mind?", chips: ['Requirements for Nursing', 'Requirements for Data Science'] })
      },
    },
    {
      name: 'intake',
      keywords: ['intake', 'start', 'deadline', 'when', 'semester', 'apply by', 'enrol', 'enroll'],
      run: ({ botMsg }) => botMsg({ text: "Most programs intake in February and July (some also November). Applications close about 6 weeks before each intake. Want me to book a tour so you can see the campus before you apply?", chips: ['Book a campus tour', 'Show all programs'] }),
    },
    {
      name: 'contact',
      keywords: ['advisor', 'adviser', 'contact', 'speak', 'human', 'call', 'email', 'agent'],
      run: ({ botMsg }) => botMsg({ text: "Happy to arrange that — an advisor can call you back. I'll grab a few details.", chips: ['Book a campus tour'] }),
    },
  ],

  booking: {
    trigger: ['book', 'tour', 'visit', 'campus', 'appointment', 'advisor call', 'call me', 'open day'],
    intro: { text: "Wonderful — let's book your campus tour. Just a few quick details. 📋" },
    prefillFrom: () => ({}),
    fields: [
      { key: 'name', label: 'Name', question: "What's your name?", parse: (t) => extractName(t) || t.trim(), validate: (v) => v && v.length > 1 },
      { key: 'email', label: 'Email', question: "What's the best email to send your confirmation to?", parse: (t) => extractEmail(t) || t.trim(), validate: (v) => extractEmail(v), retry: "That doesn't look like a full email — could you type it again? (e.g. name@email.com)" },
      { key: 'program', label: 'Program of interest', question: 'Which program are you most interested in?' },
      { key: 'time', label: 'Preferred time', question: 'When would you like to visit? (e.g. next Wednesday afternoon)' },
    ],
    summary: (d) => `Campus tour — ${d.program} · ${d.name} · ${d.email} · ${d.time}`,
    success: (d) =>
      `All set, ${d.name}! ✅ Your campus tour (interest: ${d.program}) is requested for ${d.time}. A confirmation will go to ${d.email}. See you on campus!`,
  },
}
