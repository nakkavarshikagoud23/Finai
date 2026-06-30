import { useState, useEffect } from 'react'
import { FileText, CheckCircle, Search, Laptop, FileDown, Send, X } from 'lucide-react'

export default function Onboarding() {
  const [candidates, setCandidates] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [salary, setSalary] = useState('₹12 LPA')
  const [startDate, setStartDate] = useState(() => {
    const twoWeeks = new Date()
    twoWeeks.setDate(twoWeeks.getDate() + 14)
    return twoWeeks.toISOString().split('T')[0]
  })
  const [generating, setGenerating] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [sentOffer, setSentOffer] = useState(null)

  // Simulation states for background and IT hooks
  const [offerSigned, setOfferSigned] = useState(false)
  const [bgStatus, setBgStatus] = useState('') // '', 'initiating', 'active'
  const [itStatus, setItStatus] = useState('') // '', 'syncing', 'active'

  useEffect(() => {
    fetchCandidates()
  }, [])

  const fetchCandidates = async () => {
    try {
      const response = await fetch('/api/candidates')
      const data = await response.json()
      setCandidates(data.candidates || [])
    } catch (error) {
      console.error(error)
    }
  }

  const shortlisted = candidates.filter(c => c.Status === 'Shortlisted')
  const activeCandidate = shortlisted.find(c => c.CandidateID === selectedId)

  // Automatically guess salary based on candidate's applied role when selected
  useEffect(() => {
    if (activeCandidate) {
      if (activeCandidate.Applied_Role.includes('Manager')) {
        setSalary('₹18 LPA')
      } else if (activeCandidate.Applied_Role.includes('Data Scientist')) {
        setSalary('₹15 LPA')
      } else {
        setSalary('₹12 LPA')
      }
    }
  }, [selectedId])

  const handleSendOffer = async () => {
    if (!activeCandidate) return
    setGenerating(true)
    
    // Simulate candidate email if empty
    const candidateEmail = activeCandidate.Email || `${activeCandidate.FullName.toLowerCase().replace(/\s+/g, '.')}@example.com`

    try {
      const res = await fetch('/api/features/send-offer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_id: activeCandidate.CandidateID,
          candidate_name: activeCandidate.FullName,
          role: activeCandidate.Applied_Role,
          salary: salary,
          start_date: startDate,
          email: candidateEmail
        })
      })
      const data = await res.json()
      if (res.ok) {
        setSentOffer({
          candidateName: activeCandidate.FullName,
          role: activeCandidate.Applied_Role,
          salary,
          startDate,
          envelopeId: data.envelope_id,
          email: candidateEmail
        })
        setShowPreview(false)
      } else {
        alert('Failed to send offer')
      }
    } catch (e) {
      console.error(e)
      alert('Error sending offer')
    } finally {
      setGenerating(false)
    }
  }

  const handleInitiateBgCheck = async () => {
    if (!activeCandidate) return
    setBgStatus('initiating')
    try {
      const res = await fetch('/api/features/initiate-background-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidate_id: activeCandidate.CandidateID })
      })
      if (res.ok) {
        setBgStatus('active')
      } else {
        alert('Failed to initiate check')
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleSyncIT = async () => {
    if (!activeCandidate) return
    setItStatus('syncing')
    try {
      const res = await fetch('/api/features/sync-it', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidate_id: activeCandidate.CandidateID })
      })
      if (res.ok) {
        setItStatus('active')
      } else {
        alert('Failed to sync IT')
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleReset = () => {
    setSentOffer(null)
    setOfferSigned(false)
    setBgStatus('')
    setItStatus('')
    setSelectedId('')
  }

  const handlePrint = () => {
    const printContent = document.getElementById('offer-letter-content').innerHTML
    const win = window.open('', '', 'height=800,width=800')
    win.document.write('<html><head><title>Offer Letter</title>')
    win.document.write('<style>')
    win.document.write('body { font-family: "Outfit", sans-serif; padding: 50px; color: #1e293b; line-height: 1.7; }')
    win.document.write('.header { text-align: center; margin-bottom: 50px; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; }')
    win.document.write('.header h1 { margin: 0; color: #7c3aed; font-size: 28px; }')
    win.document.write('.date { text-align: right; margin-bottom: 30px; font-weight: 500; }')
    win.document.write('.recipient { margin-bottom: 30px; }')
    win.document.write('.subject { font-weight: bold; margin-bottom: 20px; text-decoration: underline; }')
    win.document.write('.body { margin-bottom: 40px; }')
    win.document.write('.signatures { display: flex; justify-content: space-between; margin-top: 80px; }')
    win.document.write('.sig-line { border-top: 1px solid #cbd5e1; width: 220px; text-align: center; padding-top: 10px; font-size: 14px; color: #64748b; }')
    win.document.write('</style></head><body>')
    win.document.write(printContent)
    win.document.write('</body></html>')
    win.document.close()
    
    setTimeout(() => {
      win.print()
    }, 250)
  }

  return (
    <div>
      <h1>Pre-boarding & IT Provisioning</h1>
      <p className="subtitle">Automate offer letters, background checks, and hardware requests for selected candidates.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* E-Signature Section */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(124, 58, 237, 0.1)', borderRadius: '12px', color: 'var(--primary)' }}>
              <FileText size={28} />
            </div>
            <h2 style={{ margin: 0 }}>E-Signature Automation</h2>
          </div>
          
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Automatically generate dynamic offer letters merged with candidate data and send via DocuSign or HelloSign API.
          </p>

          {shortlisted.length === 0 ? (
            <div style={{ padding: '1.5rem', background: 'rgba(124, 58, 237, 0.03)', border: '1px dashed var(--glass-border)', borderRadius: '10px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No shortlisted candidates found in the database. Go to the Candidate Portal to submit a resume and shortlist them first!
            </div>
          ) : sentOffer ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1.5rem', background: 'rgba(52, 211, 153, 0.05)', borderRadius: '10px', border: '1px solid rgba(52, 211, 153, 0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
                <CheckCircle size={24} />
                <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                  {offerSigned ? 'Offer Letter Signed & Accepted!' : 'Offer Letter Sent Successfully!'}
                </span>
              </div>
              <div style={{ fontSize: '0.95rem', color: 'var(--text-main)', display: 'grid', gap: '0.25rem' }}>
                <p><strong>Candidate:</strong> {sentOffer.candidateName} ({sentOffer.email})</p>
                <p><strong>Role:</strong> {sentOffer.role}</p>
                <p><strong>Compensation:</strong> {sentOffer.salary}</p>
                <p><strong>Proposed Start Date:</strong> {sentOffer.startDate}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  <strong>DocuSign Envelope ID:</strong> {sentOffer.envelopeId}
                </p>
              </div>
              
              {!offerSigned && (
                <button 
                  className="btn btn-primary" 
                  style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))', alignSelf: 'start' }}
                  onClick={() => setOfferSigned(true)}
                >
                  Simulate Candidate Signing Letter
                </button>
              )}

              <button className="btn btn-outline" style={{ alignSelf: 'start' }} onClick={handleReset}>
                Send Another Offer
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'end' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Select Shortlisted Candidate</label>
                <select 
                  className="form-input" 
                  value={selectedId} 
                  onChange={e => setSelectedId(e.target.value)}
                >
                  <option value="">Select a candidate...</option>
                  {shortlisted.map(c => (
                    <option key={c.CandidateID} value={c.CandidateID}>
                      {c.FullName} ({c.Applied_Role})
                    </option>
                  ))}
                </select>
              </div>

              {activeCandidate && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Annual Salary (CTC)</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={salary} 
                      onChange={e => setSalary(e.target.value)} 
                      placeholder="e.g. ₹12 LPA" 
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Proposed Start Date</label>
                    <input 
                      type="date" 
                      className="form-input" 
                      value={startDate} 
                      onChange={e => setStartDate(e.target.value)} 
                    />
                  </div>

                  <button 
                    className="btn btn-primary" 
                    style={{ height: '46px', gridColumn: 'span 2' }} 
                    onClick={() => setShowPreview(true)}
                  >
                    Generate & Preview Offer Letter
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Background Check Section */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(219, 39, 119, 0.1)', borderRadius: '12px', color: 'var(--secondary)' }}>
              <Search size={28} />
            </div>
            <h2 style={{ margin: 0 }}>Background Check Hook</h2>
          </div>
          
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', flex: 1 }}>
            Trigger external API requests to Checkr to automatically initiate background screenings once the offer is signed.
          </p>

          {bgStatus === 'active' ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--success)', padding: '0.75rem', background: 'rgba(52, 211, 153, 0.1)', borderRadius: '8px', border: '1px solid rgba(52, 211, 153, 0.2)' }}>
              <CheckCircle size={20} />
              <span style={{ fontWeight: 600 }}>Screening Package (IN PROGRESS via Checkr)</span>
            </div>
          ) : (
            <button 
              className={`btn ${offerSigned ? 'btn-primary' : 'btn-outline'}`} 
              style={{ 
                width: '100%',
                background: offerSigned ? 'linear-gradient(135deg, var(--secondary), #be185d)' : 'transparent',
                color: offerSigned ? '#fff' : 'var(--text-muted)'
              }} 
              disabled={!offerSigned || bgStatus === 'initiating'}
              onClick={handleInitiateBgCheck}
            >
              {bgStatus === 'initiating' ? 'Requesting Checkr Screening...' : (offerSigned ? 'Initiate Background Screening' : 'Initiate Check (Awaiting Signature)')}
            </button>
          )}
        </div>

        {/* IT Provisioning Section */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(5, 150, 105, 0.1)', borderRadius: '12px', color: 'var(--success)' }}>
              <Laptop size={28} />
            </div>
            <h2 style={{ margin: 0 }}>Automated IT Provisioning</h2>
          </div>
          
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', flex: 1 }}>
            Upon acceptance, automatically create Jira tickets for IT to dispatch a laptop and sync with Okta to create the employee's `smartrecruit.ai` email address.
          </p>

          {itStatus === 'active' ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--success)', padding: '0.75rem', background: 'rgba(52, 211, 153, 0.1)', borderRadius: '8px', border: '1px solid rgba(52, 211, 153, 0.2)' }}>
              <CheckCircle size={20} />
              <span style={{ fontWeight: 600 }}>Jira Ticket SR-9482 Opened & Okta Active</span>
            </div>
          ) : (
            <button 
              className={`btn ${offerSigned ? 'btn-primary' : 'btn-outline'}`} 
              style={{ 
                background: offerSigned ? 'linear-gradient(135deg, var(--success), #047857)' : 'transparent',
                color: offerSigned ? '#fff' : 'var(--text-muted)',
                width: '100%' 
              }} 
              disabled={!offerSigned || itStatus === 'syncing'}
              onClick={handleSyncIT}
            >
              {itStatus === 'syncing' ? 'Triggering Provisioning Sync...' : (offerSigned ? 'Sync with Service Desk' : 'Sync (Awaiting Acceptance)')}
            </button>
          )}
        </div>

      </div>

      {/* Preview Modal Overlay */}
      {showPreview && activeCandidate && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.3)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="card" style={{
            maxWidth: '700px', width: '100%', maxHeight: '90vh', overflowY: 'auto',
            background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)', padding: '2rem', display: 'flex', flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0 }}>Offer Letter Preview</h2>
              <button 
                onClick={() => setShowPreview(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>
            </div>

            {/* Printable Letter Box */}
            <div id="offer-letter-content" style={{
              background: '#ffffff', color: '#1e293b', border: '1px solid rgba(0,0,0,0.06)',
              borderRadius: '10px', padding: '2rem', fontSize: '0.9rem', lineHeight: 1.6,
              marginBottom: '1.5rem', maxHeight: '50vh', overflowY: 'auto', textAlign: 'left'
            }}>
              <div className="header">
                <h1>SmartRecruit Inc.</h1>
                <p style={{ margin: '5px 0 0', fontSize: '12px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Technology Solutions & Talent Optimization</p>
              </div>

              <div className="date">Date: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>

              <div className="recipient">
                <strong>To:</strong><br />
                {activeCandidate.FullName}<br />
                Email: {activeCandidate.Email || `${activeCandidate.FullName.toLowerCase().replace(/\s+/g, '.')}@example.com`}<br />
                Phone: {activeCandidate.Phone || 'N/A'}
              </div>

              <div className="subject">Subject: Offer of Employment - {activeCandidate.Applied_Role}</div>

              <div className="body">
                <p>Dear {activeCandidate.FullName.split(' ')[0]},</p>
                <p>We are absolutely thrilled to extend this formal offer of employment to join our growing engineering team as a <strong>{activeCandidate.Applied_Role}</strong> at SmartRecruit Inc.</p>
                <p>Based on your excellent evaluations, code performance, and overall alignment, we believe you will be a fantastic addition to our department.</p>
                <p><strong>Terms of Employment:</strong></p>
                <ul>
                  <li><strong>Compensation:</strong> An annual salary of <strong>{salary}</strong>, payable in accordance with the company's standard payroll cycles.</li>
                  <li><strong>Start Date:</strong> Your official start date is set for <strong>{new Date(startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</strong>.</li>
                  <li><strong>Reporting to:</strong> Engineering Director.</li>
                </ul>
                <p>To accept this offer, please sign and date this document. This offer letter will remain open for acceptance until 5 days from today's date.</p>
                <p>Sincerely,</p>
                <p><strong>SmartRecruit HR Team</strong></p>
              </div>

              <div className="signatures">
                <div>
                  <div className="sig-line">SmartRecruit Director Signature</div>
                </div>
                <div>
                  <div className="sig-line">{activeCandidate.FullName} Signature Date</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={handlePrint} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileDown size={18} /> Print / Save PDF
              </button>
              <button className="btn btn-primary" onClick={handleSendOffer} disabled={generating} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Send size={18} /> {generating ? 'Sending...' : 'Send via DocuSign'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
