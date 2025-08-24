import Chatbot from './Chatbot'
import useSheetKB from './useSheetKB'
import localKB from './kb'

// Paste your Google Sheet CSV publish link here
const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQjPVwXElfOp7FKYJx9eMpvEZ_euH98Vj4JsrunFeiH1_RFCkRwpE8GhaqohB2Rr-r7Q1H0nWzrXRPY/pub?gid=0&single=true&output=csv'

export default function ChatbotWithSheet() {
  const { kb, error, lastUpdated } = useSheetKB(CSV_URL, localKB, 5 * 60 * 1000) // refresh every 5 min

  return (
    <>
      <Chatbot kb={kb} />
      {/* Optional tiny status for admins; remove in production */}
      <div style={{ position: 'fixed', right: 20, bottom: 84, fontSize: 10, color: '#666' }}>
        {error ? `KB error` : lastUpdated ? `KB ${new Date(lastUpdated).toLocaleTimeString()}` : 'Loading KB…'}
      </div>
    </>
  )
}