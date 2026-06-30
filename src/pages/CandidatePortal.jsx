import { useState } from 'react'

export default function CandidatePortal() {
  const [role, setRole] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file || !role) return

    setLoading(true)
    const formData = new FormData()
    formData.append('role', role)
    formData.append('file', file)

    try {
      const response = await fetch('/api/candidates/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()
      setResult(data.candidate)
    } catch (error) {
      console.error('Upload failed:', error)
      alert('Failed to connect to backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1>Candidate Application Portal</h1>
        <p className="subtitle">Upload your resume to apply. Our AI engine will auto-parse your experience.</p>
      </div>

      <div className="card">
        {!result ? (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Position Applying For</label>
              <select 
                className="form-input" 
                value={role} 
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="" disabled>Select a role...</option>
                <option value="Software Engineer">Software Engineer</option>
                <option value="Product Manager">Product Manager</option>
                <option value="Data Scientist">Data Scientist</option>
                <option value="UX Designer">UX Designer</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Upload Resume (PDF/DOCX)</label>
              <div style={{
                  border: '2px dashed var(--glass-border)',
                  borderRadius: '10px',
                  padding: '3rem 2rem',
                  textAlign: 'center',
                  background: 'rgba(124, 58, 237, 0.02)',
                  cursor: 'pointer'
                }}>
                <input 
                  type="file" 
                  onChange={(e) => setFile(e.target.files[0])}
                  style={{ margin: '0 auto', display: 'block' }}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'AI Processing...' : 'Submit Application'}
            </button>
          </form>
        ) : (
          <div>
            <div style={{ color: 'var(--success)', marginBottom: '1rem', fontWeight: 'bold' }}>✓ Application Submitted</div>
            <div style={{ background: 'rgba(124, 58, 237, 0.04)', border: '1px solid var(--glass-border)', padding: '1.5rem', borderRadius: '10px' }}>
              <p><strong>Name:</strong> {result.FullName}</p>
              <p><strong>Role:</strong> {result.Applied_Role}</p>
              <p><strong>Extracted Skills:</strong> {result.Extracted_Skills}</p>
            </div>
            <button onClick={() => setResult(null)} className="btn btn-outline" style={{ marginTop: '1.5rem', width: '100%' }}>
              Submit Another
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
