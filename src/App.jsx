import { useState } from 'react'
import CandidatePortal from './pages/CandidatePortal'
import HRDashboard from './pages/HRDashboard'
import DEIDashboard from './pages/DEIDashboard'
import AssessmentHub from './pages/AssessmentHub'
import Onboarding from './pages/Onboarding'
import Login from './pages/Login'
import './index.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userEmail, setUserEmail] = useState('')
  const [currentView, setCurrentView] = useState('portal')

  const navItems = [
    { id: 'portal', label: 'Candidate Portal (Public)' },
    { id: 'dashboard', label: 'Core HR Dashboard' },
    { id: 'dei', label: 'DEI & Analytics' },
    { id: 'assessment', label: 'Assessment & Anti-Cheat' },
    { id: 'onboarding', label: 'Pre-boarding & IT' },
  ]

  const handleLogin = (email) => {
    setIsAuthenticated(true)
    setUserEmail(email)
    setCurrentView('dashboard')
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setUserEmail('')
    setCurrentView('portal')
  }

  // If not authenticated, user can only see the portal or login
  if (!isAuthenticated && currentView !== 'portal') {
    return <Login onLogin={handleLogin} />
  }

  const renderContent = () => {
    switch(currentView) {
      case 'portal': return <CandidatePortal />
      case 'dashboard': return <HRDashboard />
      case 'dei': return <DEIDashboard />
      case 'assessment': return <AssessmentHub />
      case 'onboarding': return <Onboarding />
      default: return <HRDashboard />
    }
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-box">AI</div>
          <h2 style={{ fontSize: '1.25rem', letterSpacing: '-0.05em', margin: 0 }}>SmartRecruit</h2>
        </div>
        
        <div style={{ marginBottom: '1rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0 1rem' }}>
          Menu
        </div>
        
        <nav style={{ flex: 1 }}>
          {navItems.map(item => {
            // Hide secure routes from unauthenticated users in sidebar
            if (!isAuthenticated && item.id !== 'portal') return null;
            
            return (
              <div 
                key={item.id}
                className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                onClick={() => setCurrentView(item.id)}
              >
                {item.label}
              </div>
            )
          })}
        </nav>

        {isAuthenticated ? (
          <div style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', padding: '0 0.5rem' }}>Logged in as:<br/><strong style={{ color: 'var(--text-main)' }}>{userEmail}</strong></div>
            <button className="btn btn-outline" style={{ width: '100%', padding: '0.5rem' }} onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <div style={{ marginTop: 'auto' }}>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setCurrentView('dashboard')}>HR Login</button>
          </div>
        )}
      </aside>

      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  )
}

export default App
