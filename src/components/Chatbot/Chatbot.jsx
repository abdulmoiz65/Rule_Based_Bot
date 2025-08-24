import { useEffect, useMemo, useRef, useState } from 'react'
import Fuse from 'fuse.js'
import localKB from './kb'

const UI = {
  welcome: {
    en: 'Hi! Ask me about admissions, fees, scholarships, or office hours.',
    es: '¡Hola! Pregúntame sobre admisiones, tasas, becas u horarios.',
    ar: 'مرحباً! اسألني عن القبول أو الرسوم أو المنح أو ساعات العمل.'
  },
  placeholder: { en: 'Type your question…', es: 'Escribe tu pregunta…', ar: 'اكتب سؤالك…' },
  send: { en: 'Send', es: 'Enviar', ar: 'إرسال' },
  notFound: {
    en: "Sorry, I couldn't find that. Try rephrasing or pick a quick option below.",
    es: 'Lo siento, no encontré eso. Intenta reformular o elige una opción abajo.',
    ar: 'عذراً، لم أجد إجابة. حاول صياغة السؤال بشكل آخر أو اختر خياراً أدناه.'
  },
  suggestionsTitle: { en: 'Suggestions', es: 'Sugerencias', ar: 'اقتراحات' }
}

function normalize(s) {
  return s
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function guessLang(text) {
  const t = text || ''
  if (/[؀-ۿ]/.test(t)) return 'ar'
  if (/[ñáéíóúü¿¡]/i.test(t)) return 'es'
  return 'en'
}

// Build a fuzzy searcher over the current KB + language
function makeSearcher(kb, lang = 'en') {
  const docs = kb.map(item => ({
    id: item.id,
    answer: item.answer[lang] || item.answer.en,
    patterns: [
      ...(item.patterns[lang] || []),
      ...(item.patterns.en || [])
    ].map(normalize)
  }))
  const fuse = new Fuse(docs, { includeScore: true, threshold: 0.42, distance: 100, keys: ['patterns'] })
  return (q) => {
    const nq = normalize(q)
    const res = fuse.search(nq)[0]
    if (!res) return { text: null, id: null, score: 1 }
    return { text: res.item.answer, id: res.item.id, score: res.score }
  }
}

export default function Chatbot({ kb, supported = ['en','es','ar'], defaultLang = (navigator.language || 'en').slice(0,2) }) {
  const KB = kb && kb.length ? kb : localKB
  const initialLang = supported.includes(defaultLang) ? defaultLang : 'en'
  const [open, setOpen] = useState(false)
  const [lang, setLang] = useState(initialLang)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('uniChat')
    return saved ? JSON.parse(saved) : [{ role: 'bot', text: UI.welcome[initialLang] }]
  })
  const endRef = useRef(null)

  useEffect(() => { localStorage.setItem('uniChat', JSON.stringify(messages)) }, [messages])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, open])

  const search = useMemo(() => makeSearcher(KB, lang), [KB, lang])

  const handleSend = () => {
    const user = input.trim()
    if (!user) return

    if (messages.length <= 1) {
      const detected = guessLang(user)
      if (supported.includes(detected) && detected !== lang) setLang(detected)
    }

    setMessages(m => [...m, { role: 'user', text: user }])

    const { text } = search(user)
    const reply = text || UI.notFound[lang]
    setMessages(m => [...m, { role: 'bot', text: reply }])
    setInput('')
  }

  const quickAsk = (id) => {
    const item = KB.find(k => k.id === id)
    if (!item) return
    const q = item.patterns[lang]?.[0] || item.patterns.en?.[0] || id
    setInput(q)
    setTimeout(handleSend, 0)
  }

  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', right: 20, bottom: 20, zIndex: 9999,
          width: 56, height: 56, borderRadius: '50%',
          background: '#2b6cb0', color: '#fff', border: 'none',
          boxShadow: '0 6px 18px rgba(0,0,0,0.2)', cursor: 'pointer', fontSize: 22
        }}
        aria-label="Open chat"
      >
        💬
      </button>

      {open && (
        <div style={{
          position: 'fixed', right: 20, bottom: 84, zIndex: 9999,
          width: 360, maxWidth: 'calc(100vw - 40px)', height: 520,
          background: '#fff', border: '1px solid #e6e6e6', borderRadius: 12,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          boxShadow: '0 12px 28px rgba(0,0,0,0.18)'
        }}>
          <div style={{ padding: 12, background: '#1a202c', color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
            <strong style={{ flex: 1 }}>University Assistant</strong>
            <select value={lang} onChange={e => setLang(e.target.value)} style={{ background: '#2d3748', color: '#fff', border: 'none', padding: '6px 8px', borderRadius: 6 }}>
              {supported.map(l => <option key={l} value={l}>{l.toUpperCase()}</option>)}
            </select>
          </div>

          <div style={{ flex: 1, padding: 10, overflowY: 'auto', background: '#f8fafc' }}>
            {messages.map((m, i) => (
              <div key={i} style={{ margin: '8px 0', textAlign: m.role === 'user' ? 'right' : 'left' }}>
                <span style={{ display: 'inline-block', padding: '8px 10px', borderRadius: 10, background: m.role === 'user' ? '#d1e7ff' : '#fff', border: '1px solid #e6e6e6', maxWidth: '85%', whiteSpace: 'pre-wrap' }}>
                  {m.text}
                </span>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div style={{ padding: '6px 10px', borderTop: '1px solid #eee', background: '#fff' }}>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>{UI.suggestionsTitle[lang]}:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['admissions','fees','scholarships','office_hours'].map(id => (
                <button key={id} onClick={() => quickAsk(id)} style={{ padding: '6px 10px', borderRadius: 14, border: '1px solid #ddd', background: '#fafafa', cursor: 'pointer' }}>
                  {KB.find(k => k.id === id)?.patterns[lang]?.[0] || id}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, padding: 10, background: '#fff', borderTop: '1px solid #eee' }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder={UI.placeholder[lang]}
              style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #ddd' }}
            />
            <button onClick={handleSend} style={{ padding: '10px 14px', borderRadius: 8, border: 'none', background: '#2b6cb0', color: '#fff', cursor: 'pointer' }}>
              {UI.send[lang]}
            </button>
          </div>
        </div>
      )}
    </>
  )
}