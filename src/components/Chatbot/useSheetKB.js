import { useEffect, useState } from 'react'
import Papa from 'papaparse'

// Convert rows [{id,lang,patterns,answer}] to the in-app KB shape
function rowsToKB(rows) {
  const map = {}
  for (const r of rows) {
    const id = (r.id || '').trim()
    const lang = (r.lang || 'en').trim().toLowerCase()
    const patterns = (r.patterns || '').split('|').map(s => s.trim()).filter(Boolean)
    const answer = (r.answer || '').trim()
    if (!id || !answer) continue
    if (!map[id]) map[id] = { id, patterns: {}, answer: {} }
    map[id].patterns[lang] = [...(map[id].patterns[lang] || []), ...patterns]
    map[id].answer[lang] = answer
  }
  return Object.values(map)
}

export default function useSheetKB(csvUrl, fallbackKB = [], refreshMs = 5 * 60 * 1000) {
  const [kb, setKb] = useState(fallbackKB)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  const load = () => new Promise((resolve) => {
    Papa.parse(csvUrl, {
      download: true,
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      complete: (res) => {
        try {
          const next = rowsToKB(res.data)
          if (next.length) {
            setKb(next)
            setLastUpdated(new Date().toISOString())
            setError(null)
          }
          resolve()
        } catch (e) {
          setError('Failed to parse KB'); resolve()
        }
      },
      error: () => { setError('Failed to fetch KB'); resolve() }
    })
  })

  useEffect(() => {
    let timer
    load()
    if (refreshMs > 0) timer = setInterval(load, refreshMs)
    return () => clearInterval(timer)
  }, [csvUrl, refreshMs])

  return { kb, error, lastUpdated }
}