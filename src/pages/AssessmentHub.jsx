import { useState } from 'react'

export default function AssessmentHub() {
  const [username, setUsername] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleAnalyze = async () => {
    if (!username) return;
    setLoading(true);
    try {
      const res = await fetch('/api/features/analyze-github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
      })
      const data = await res.json()
      setAnalysis(data.analysis)
    } catch (e) {
      console.error(e)
      setAnalysis("Error connecting to server.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>Assessment & Anti-Cheat Hub</h1>
      <p className="subtitle">Manage coding tests, AI proctoring, and automated skill validation.</p>
      
      <div className="grid-3">
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="form-label">GitHub Auto-Analyzer</div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            AI scans candidate repos for code quality and predicts skill level.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Enter GitHub Username (e.g. torvalds)"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
            <button className="btn btn-primary" onClick={handleAnalyze} disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze Profile'}
            </button>
          </div>
          
          {analysis && (
            <div style={{ background: 'rgba(124, 58, 237, 0.04)', border: '1px solid var(--glass-border)', padding: '1.25rem', borderRadius: '10px', fontSize: '0.9rem', whiteSpace: 'pre-wrap', color: 'var(--text-main)' }}>
              <strong>AI Analysis Result:</strong><br/>
              {analysis}
            </div>
          )}
        </div>

        <div className="card">
          <div className="form-label">Live In-Browser Coding</div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Setup pair-programming technical tests.</p>
          <button className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', width: '100%' }}>Create Test</button>
        </div>
      </div>
    </div>
  )
}
