import { useState } from 'react'
import { useApp } from '../context/AppContext'

export default function AuthPage() {
  const { loginUser, registerUser, message, setMessage } = useApp()
  const [authMode, setAuthMode] = useState('login')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
  })

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const switchMode = () => {
    setAuthMode((prev) => (prev === 'login' ? 'register' : 'login'))
    setMessage('')
    setFormData({ name: '', email: '', password: '', role: 'student' })
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (authMode === 'register') {
      if (!formData.name || !formData.email || !formData.password) {
        setMessage('Please fill in all registration details.')
        return
      }

      const success = registerUser(formData)
      if (success) {
        setAuthMode('login')
        setFormData({ name: '', email: '', password: '', role: 'student' })
      }
      return
    }

    if (!formData.email || !formData.password) {
      setMessage('Please enter your email and password.')
      return
    }

    loginUser({ email: formData.email, password: formData.password })
  }

  return (
    <div className="shell auth-shell">
      <div className="auth-layout">
        <aside className="auth-showcase">
          <div className="auth-showcase__content">
            <p className="eyebrow">Greenfield LMS</p>
            <h1>Learn calmly. Teach clearly.</h1>
            <p className="subtitle">
              A warm learning space for attendance, assignments, and classroom progress —
              designed with soft greens, snow whites, and light brown accents.
            </p>
            <ul className="auth-showcase__list">
              <li>Daily attendance with flexible edits</li>
              <li>Assignment submissions by text or file</li>
              <li>Teacher and student portals in one place</li>
            </ul>
          </div>
          <div className="auth-showcase__orb auth-showcase__orb--one" />
          <div className="auth-showcase__orb auth-showcase__orb--two" />
        </aside>

        <div className="card auth-card">
          <div className="brand-block">
            <p className="eyebrow">{authMode === 'login' ? 'Sign in' : 'Join us'}</p>
            <h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p className="subtitle">
              {authMode === 'login'
                ? 'Enter your credentials to open your portal.'
                : 'Tell us a few details to get started as a teacher or student.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {authMode === 'register' && (
              <label>
                Full name
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleFieldChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                />
              </label>
            )}

            <label>
              Email
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleFieldChange}
                placeholder="name@example.com"
                autoComplete="email"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleFieldChange}
                placeholder="Enter password"
                autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              />
            </label>

            {authMode === 'register' && (
              <label>
                Role
                <select name="role" value={formData.role} onChange={handleFieldChange}>
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                </select>
              </label>
            )}

            <button type="submit" className="primary-button">
              {authMode === 'login' ? 'Login' : 'Register'}
            </button>
          </form>

          {message && <p className={`message ${message.includes('Invalid') ? 'message--error' : ''}`}>{message}</p>}

          {authMode === 'login' && (
            <div className="demo-credentials">
              <p className="demo-credentials__title">Demo accounts</p>
              <p>Teacher: teacher@greenfield.edu / teacher123</p>
              <p>Student: ava@greenfield.edu / student123</p>
            </div>
          )}

          <button type="button" className="switch-link" onClick={switchMode}>
            {authMode === 'login'
              ? 'Not an existing user? Go to register'
              : 'Already have an account? Login'}
          </button>
        </div>
      </div>
    </div>
  )
}
