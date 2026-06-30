import { useState, useEffect } from 'react'
import { Users, TrendingUp, Clock, Activity } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

export default function HRDashboard() {
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [blindActive, setBlindActive] = useState(true)

  useEffect(() => {
    fetchCandidates()
  }, [])

  const fetchCandidates = async () => {
    try {
      const response = await fetch('/api/candidates')
      const data = await response.json()
      setCandidates(data.candidates || [])

      const bsRes = await fetch('/api/features/blind-screening')
      const bsData = await bsRes.json()
      setBlindActive(bsData.active)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  // Mock data for charts if DB is empty
  const defaultChartData = [
    { name: 'Mon', apps: 4 }, { name: 'Tue', apps: 7 },
    { name: 'Wed', apps: 5 }, { name: 'Thu', apps: 12 },
    { name: 'Fri', apps: 8 }, { name: 'Sat', apps: 2 },
  ]

  const scoreData = candidates.length > 0 ? [
    { range: '90-100', count: candidates.filter(c => c.ATS_Score >= 90).length },
    { range: '80-89', count: candidates.filter(c => c.ATS_Score >= 80 && c.ATS_Score < 90).length },
    { range: '70-79', count: candidates.filter(c => c.ATS_Score >= 70 && c.ATS_Score < 80).length },
    { range: '<70', count: candidates.filter(c => c.ATS_Score < 70).length },
  ] : [
    { range: '90-100', count: 2 }, { range: '80-89', count: 5 },
    { range: '70-79', count: 3 }, { range: '<70', count: 1 }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Core HR Dashboard</h1>
          <p className="subtitle">Real-time candidate pipeline and AI recruitment analytics.</p>
        </div>
        <button className="btn btn-primary" onClick={fetchCandidates}>
          <Activity size={18} style={{ marginRight: '0.5rem' }} /> Refresh Pipeline
        </button>
      </div>

      <div className="grid-3">
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(139, 92, 246, 0.15)', borderRadius: '12px', color: 'var(--primary)' }}>
            <Users size={32} />
          </div>
          <div>
            <div className="form-label" style={{ marginBottom: '0.25rem' }}>Total Applicants</div>
            <h2 style={{ fontSize: '2.5rem', margin: 0 }}>{candidates.length}</h2>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(52, 211, 153, 0.15)', borderRadius: '12px', color: 'var(--success)' }}>
            <TrendingUp size={32} />
          </div>
          <div>
            <div className="form-label" style={{ marginBottom: '0.25rem' }}>Avg ATS Score</div>
            <h2 style={{ fontSize: '2.5rem', margin: 0 }}>
              {candidates.length ? Math.round(candidates.reduce((sum, c) => sum + c.ATS_Score, 0) / candidates.length) : 0}%
            </h2>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(236, 72, 153, 0.15)', borderRadius: '12px', color: 'var(--secondary)' }}>
            <Clock size={32} />
          </div>
          <div>
            <div className="form-label" style={{ marginBottom: '0.25rem' }}>Predictive Time-to-Hire</div>
            <h2 style={{ fontSize: '2.5rem', margin: 0, color: 'var(--secondary)' }}>12 Days</h2>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Application Volume (Weekly)</h3>
          <div style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={defaultChartData}>
                <defs>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-deep)', border: '1px solid var(--glass-border)', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="apps" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorApps)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>ATS Score Distribution</h3>
          <div style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreData}>
                <XAxis dataKey="range" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ background: 'var(--bg-deep)', border: '1px solid var(--glass-border)', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="var(--secondary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <h3 style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)', margin: 0 }}>Recent Candidates</h3>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading records...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Role</th>
                <th>AI Skills Extracted</th>
                <th>ATS Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {candidates.sort((a,b) => b.ATS_Score - a.ATS_Score).slice(0, 10).map((c, i) => (
                <tr key={i}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{blindActive ? `Candidate ${c.CandidateID}` : c.FullName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{blindActive ? 'Redacted (Blind Mode)' : c.Email}</div>
                  </td>
                  <td>{c.Applied_Role}</td>
                  <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.Extracted_Skills}
                  </td>
                  <td><span style={{ fontWeight: 700, color: c.ATS_Score >= 80 ? 'var(--success)' : 'inherit' }}>{c.ATS_Score}%</span></td>
                  <td>
                    <span className={`badge ${c.Status === 'Shortlisted' ? 'badge-success' : 'badge-danger'}`}>
                      {c.Status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
