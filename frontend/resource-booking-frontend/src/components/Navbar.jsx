import React from 'react'
import { Link } from 'react-router-dom'

const Navbar = () => {
  const userRole = localStorage.getItem('userRole')
  const userName = localStorage.getItem('userName')
  const userRoleNum = userRole ? parseInt(userRole) : 0

  const handleLogout = () => {
    localStorage.clear()
    window.location.href = '/login'
  }

  const getRoleName = () => {
    if (userRoleNum === 1) return 'User'
    if (userRoleNum === 2) return 'Admin'
    if (userRoleNum === 3) return 'Super Admin'
    return 'Guest'
  }

  const getRoleColor = () => {
    if (userRoleNum === 1) return '#48bb78'
    if (userRoleNum === 2) return '#4299e1'
    if (userRoleNum === 3) return '#ed8936'
    return '#a0aec0'
  }

  return (
    <nav style={{
      background: 'white',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      padding: '12px 0',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0 20px',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <span style={{ fontSize: '24px' }}>📚</span>
          <span style={{ fontSize: '18px', fontWeight: 'bold', background: 'linear-gradient(135deg, #667eea, #764ba2)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Resource Booking</span>
        </Link>
        
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link to="/dashboard" style={{ color: '#4a5568', textDecoration: 'none', padding: '8px 12px', borderRadius: '8px' }}>🏠 Dashboard</Link>
          <Link to="/resources" style={{ color: '#4a5568', textDecoration: 'none', padding: '8px 12px', borderRadius: '8px' }}>📦 Resources</Link>
          <Link to="/my-bookings" style={{ color: '#4a5568', textDecoration: 'none', padding: '8px 12px', borderRadius: '8px' }}>📋 My Bookings</Link>
          
          {(userRoleNum === 2 || userRoleNum === 3) && (
            <Link to="/admin" style={{ background: 'linear-gradient(135deg, #667eea15, #764ba215)', color: '#667eea', fontWeight: '600', textDecoration: 'none', padding: '8px 12px', borderRadius: '8px' }}>⚙️ Admin Panel</Link>
          )}
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 12px', borderRadius: '20px', backgroundColor: '#f7fafc', border: `1px solid ${getRoleColor()}` }}>
            <span>👤</span>
            <span style={{ fontWeight: '500' }}>{userName || 'User'}</span>
            <span style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: 'bold', color: 'white', backgroundColor: getRoleColor() }}>{getRoleName()}</span>
          </div>
          
          <button onClick={handleLogout} style={{ padding: '8px 16px', background: '#f56565', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>🚪 Logout</button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar