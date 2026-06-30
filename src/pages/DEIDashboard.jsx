import { useState, useEffect } from 'react'

export default function DEIDashboard() {
  const [jdText, setJdText] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [blindActive, setBlindActive] = useState(true)
  const [toggling, setToggling] = useState(false)

  useEffect(() => {
    fetchBlindScreeningStatus()
  }, [])

  const fetchBlindScreeningStatus = async () => {
    try {
      const res = await fetch('/api/features/blind-screening')
      const data = await res.json()
      setBlindActive(data.active)
    } catch (e) {
      console.error(e)
    }
  }

  const handleToggleBlind = async () => {
    setToggling(true)
    try {
      const res = await fetch('/api/features/blind-screening', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !blindActive })
      })
      const data = await res.json()
      setBlindActive(data.active)
    } catch (e) {
      console.error(e)
    } finally {
      setToggling(false)
    }
  }

  const handleScan = async () => {
    if (!jdText) return;
    setLoading(true);
    try {
      const res = await fetch('/api/features/scan-jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jd_text: jdText })
      })
      const data = await res.json()
      setResult(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>DEI & Analytics Dashboard</h1>
      <p className="subtitle">Track diversity metrics, run blind resume screening, and analyze equal pay compliance.</p>
      
      <div className="grid-3">
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="form-label">Inclusive Job Description Generator</div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Paste your Job Description below. AI will flag biased or exclusionary language and suggest inclusive alternatives.
          </p>
          <textarea 
            className="form-input" 
            rows="5"
            placeholder="Paste Job Description here..."
            value={jdText}
            onChange={e => setJdText(e.target.value)}
            style={{ marginBottom: '1rem', resize: 'vertical' }}
          ></textarea>
          <button className="btn btn-primary" onClick={handleScan} disabled={loading}>
            {loading ? 'Scanning for Bias...' : 'Scan Job Description'}
          </button>

          {result && (
            <div style={{ marginTop: '1.5rem', padding: '1.25rem', background: 'rgba(124, 58, 237, 0.04)', border: '1px solid var(--glass-border)', borderRadius: '10px', color: 'var(--text-main)' }}>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                {result.biased_terms_found?.length > 0 ? (
                  result.biased_terms_found.map((term, i) => (
                    <span key={i} className="badge badge-danger">{term}</span>
                  ))
                ) : (
                  <span className="badge badge-success">No Biased Terms Found!</span>
                )}
              </div>
              <p style={{ fontSize: '0.9rem' }}><strong>Suggestions:</strong> {result.suggestions}</p>
            </div>
          )}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="form-label">Blind Screening Mode</div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem', flex: 1 }}>
            Automatically redacts PII (Names, Emails, Phone Numbers) from resumes in the HR Dashboard to eliminate subconscious bias during screening.
          </p>
          
          <button 
            className={`btn ${blindActive ? 'btn-primary' : 'btn-outline'}`} 
            style={{ 
              width: '100%', 
              background: blindActive ? 'linear-gradient(135deg, var(--success), #047857)' : 'transparent',
              color: blindActive ? '#fff' : 'var(--text-main)',
              border: blindActive ? 'none' : '1px solid var(--glass-border)'
            }} 
            onClick={handleToggleBlind} 
            disabled={toggling}
          >
            {toggling ? 'Updating...' : (blindActive ? 'ACTIVE (PII REDACTED)' : 'INACTIVE (SHOW ALL)')}
          </button>
        </div>
      </div>
    </div>
  )
}
