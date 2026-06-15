import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authService } from '../services/api'

const Login = () => {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({ username: '', password: '' })

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token && token !== '' && token !== 'null') {
      window.location.href = '/dashboard'
    }
  }, [])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await authService.signin(formData)
      
      if (response.code === 200 && response.jwt) {
        localStorage.setItem('token', response.jwt)
        localStorage.setItem('userName', formData.username)
        
        try {
          const profileRes = await authService.getProfile()
          if (profileRes.code === 200 && profileRes.data) {
            localStorage.setItem('userRole', profileRes.data.role)
            localStorage.setItem('userEmail', profileRes.data.email)
            localStorage.setItem('userPhone', profileRes.data.phone)
          } else {
            localStorage.setItem('userRole', '1')
          }
        } catch (profileError) {
          localStorage.setItem('userRole', '1')
        }
        
        toast.success('Login successful! Redirecting...')
        setTimeout(() => {
          window.location.href = '/dashboard'
        }, 500)
      } else {
        toast.error(response.message || 'Invalid username or password')
      }
    } catch (error) {
      toast.error('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const quickLogin = (username, password) => {
    setFormData({ username, password })
    setTimeout(() => {
      handleSubmit({ preventDefault: () => {} })
    }, 100)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-5" style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)'
    }}>
      <div style={{
        display: 'flex',
        maxWidth: '1100px',
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '30px',
        overflow: 'hidden',
        boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
        animation: 'fadeInUp 0.6s ease-out'
      }}>
        {/* Left Panel */}
        <div style={{
          flex: 1,
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          padding: '50px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: 'white'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '70px', marginBottom: '20px', animation: 'bounce 2s infinite' }}>📚</div>
            <h2 style={{ fontSize: '32px', marginBottom: '10px', fontWeight: 'bold' }}>
              Resource<span style={{ color: '#ffd700' }}>Booking</span>
            </h2>
            <p style={{ fontSize: '14px', opacity: 0.9 }}>Manage your resources efficiently</p>
          </div>
          
          <div style={{ marginTop: '40px' }}>
            {['✓ Easy Resource Booking', '✓ Real-time Availability', '✓ 24/7 Support', '✓ Role Based Access'].map((feature, i) => (
              <div key={i} style={{ marginBottom: '12px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {feature}
              </div>
            ))}
          </div>
          
          <div style={{ marginTop: '30px', padding: '15px', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '15px', backdropFilter: 'blur(10px)' }}>
            <p style={{ fontWeight: 'bold', marginBottom: '8px', fontSize: '12px' }}>🔐 Test Credentials:</p>
            <p style={{ fontSize: '11px', marginBottom: '4px' }}>👤 User: user / 123</p>
            <p style={{ fontSize: '11px', marginBottom: '4px' }}>👑 Admin: heshu / 1234</p>
            <p style={{ fontSize: '11px' }}>⭐ Super Admin: Anitha / 12345</p>
          </div>
        </div>
        
        {/* Right Panel */}
        <div style={{ flex: 1, padding: '50px', backgroundColor: 'white' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h2 className="gradient-text" style={{ fontSize: '32px', marginBottom: '10px' }}>Welcome Back!</h2>
            <p style={{ color: '#666' }}>Sign in to your account</p>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontWeight: '500' }}>Username</label>
              <input
                type="text"
                name="username"
                className="input"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="Enter your username"
              />
            </div>
            
            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontWeight: '500' }}>Password</label>
              <input
                type="password"
                name="password"
                className="input"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter your password"
              />
            </div>
            
            <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <p style={{ color: '#666' }}>
              Don't have an account? <Link to="/register" style={{ color: '#667eea', fontWeight: '500' }}>Create Account</Link>
            </p>
          </div>
          
          {/* Quick Login Buttons */}
          <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #e0e0e0' }}>
            <p style={{ textAlign: 'center', fontSize: '12px', color: '#666', marginBottom: '12px' }}>Quick Login (Demo)</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button onClick={() => quickLogin('user', '123')} className="btn-success" style={{ padding: '6px 16px', fontSize: '12px' }}>👤 User</button>
              <button onClick={() => quickLogin('heshu', '1234')} className="btn-primary" style={{ padding: '6px 16px', fontSize: '12px' }}>👑 Admin</button>
              <button onClick={() => quickLogin('Anitha', '12345')} className="btn-warning" style={{ padding: '6px 16px', fontSize: '12px' }}>⭐ Super Admin</button>
            </div>
          </div>
          
          {/* Team Footer */}
          <div style={{ marginTop: '30px', textAlign: 'center' }}>
            <p style={{ fontSize: '11px', color: '#999' }}>© 2026 Resource Booking System | All Rights Reserved</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login