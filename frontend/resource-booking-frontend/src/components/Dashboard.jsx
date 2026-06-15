import React, { useState, useEffect } from 'react'
import { resourceService, bookingService, authService } from '../services/api'

const Dashboard = () => {
  const [userName, setUserName] = useState('')
  const [userRole, setUserRole] = useState('')
  const [stats, setStats] = useState({ totalResources: 0, availableResources: 0, myBookings: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) window.location.href = '/login'
    else fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const profileRes = await authService.getProfile()
      if (profileRes.code === 200 && profileRes.data) {
        setUserName(profileRes.data.fullname)
        setUserRole(profileRes.data.role)
      }
      
      const resourcesRes = await resourceService.getAllResources()
      const bookingsRes = await bookingService.getMyBookings()
      
      let total = 0, available = 0, bookingsCount = 0
      if (resourcesRes.code === 200) {
        total = resourcesRes.resources?.length || 0
        available = resourcesRes.resources?.filter(r => r.availableQuantity > 0).length || 0
      }
      if (bookingsRes.code === 200) bookingsCount = bookingsRes.bookings?.length || 0
      
      setStats({ totalResources: total, availableResources: available, myBookings: bookingsCount })
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRoleBadge = () => {
    const role = parseInt(userRole)
    if (role === 1) return { text: 'User', color: '#48bb78' }
    if (role === 2) return { text: 'Admin', color: '#4299e1' }
    return { text: 'Super Admin', color: '#ed8936' }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <div className="loading-text">🎯 Loading your dashboard...</div>
      </div>
    )
  }

  const roleBadge = getRoleBadge()

  return (
    <div className="container">
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea, #764ba2)', 
        borderRadius: '24px', 
        padding: '30px',
        color: 'white',
        marginBottom: '30px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>Welcome back, {userName}! 🎉</h1>
            <p style={{ opacity: 0.9 }}>Here's your dashboard overview</p>
          </div>
          <div style={{ 
            background: 'rgba(255,255,255,0.2)', 
            padding: '8px 20px', 
            borderRadius: '30px',
            backdropFilter: 'blur(10px)'
          }}>
            {roleBadge.text}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-value">{stats.totalResources}</div>
          <div className="stat-label">Total Resources</div>
        </div>
        
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #48bb78, #38a169)' }}>
          <div className="stat-icon">✅</div>
          <div className="stat-value">{stats.availableResources}</div>
          <div className="stat-label">Available Resources</div>
        </div>
        
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #ed8936, #dd6b20)' }}>
          <div className="stat-icon">📋</div>
          <div className="stat-value">{stats.myBookings}</div>
          <div className="stat-label">My Bookings</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ background: 'white', borderRadius: '24px', padding: '30px', boxShadow: '0 5px 15px rgba(0,0,0,0.08)' }}>
        <h2 style={{ marginBottom: '20px', color: '#333' }}>⚡ Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <div className="action-card" onClick={() => window.location.href = '/resources'}>
            <div className="action-icon">🔍</div>
            <h4>Browse Resources</h4>
            <p style={{ fontSize: '12px', color: '#666' }}>View and book resources</p>
          </div>
          
          <div className="action-card" onClick={() => window.location.href = '/my-bookings'}>
            <div className="action-icon">📅</div>
            <h4>My Bookings</h4>
            <p style={{ fontSize: '12px', color: '#666' }}>Check your bookings</p>
          </div>
          
          {(parseInt(userRole) === 2 || parseInt(userRole) === 3) && (
            <div className="action-card" onClick={() => window.location.href = '/admin'}>
              <div className="action-icon">⚙️</div>
              <h4>Admin Panel</h4>
              <p style={{ fontSize: '12px', color: '#666' }}>Manage resources</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard