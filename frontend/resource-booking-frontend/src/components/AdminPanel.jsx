import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { resourceService, userService, bookingService } from '../services/api'
import toast from 'react-hot-toast'

const AdminPanel = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('resources')
  const [loading, setLoading] = useState(true)
  
  const [resources, setResources] = useState([])
  const [users, setUsers] = useState([])
  const [bookings, setBookings] = useState([])
  
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showEditUserModal, setShowEditUserModal] = useState(false)
  const [editingResource, setEditingResource] = useState(null)
  const [editingUser, setEditingUser] = useState(null)
  const [newResource, setNewResource] = useState({
    resource_name: '',
    resource_type: '',
    description: '',
    total_quantity: 0,
    available_quantity: 0,
    location: '',
    costPerHour: 0
  })

  const userRole = localStorage.getItem('userRole')
  const userName = localStorage.getItem('userName')
  const userRoleNum = userRole ? parseInt(userRole) : 0

  useEffect(() => {
    if (userRoleNum < 2) {
      toast.error('Access denied! Admin privileges required.')
      navigate('/dashboard')
      return
    }
    fetchData()
  }, [activeTab])

  const fetchData = async () => {
    setLoading(true)
    try {
      if (activeTab === 'resources') {
        const response = await resourceService.getAllResources()
        if (response.code === 200) {
          setResources(response.resources || [])
        }
      } else if (activeTab === 'users') {
        const response = await userService.getAllUsers()
        if (response.code === 200) {
          setUsers(response.users || [])
        }
      } else if (activeTab === 'bookings') {
        const response = await bookingService.getAllBookings()
        if (response.code === 200) {
          setBookings(response.bookings || [])
        }
      }
    } catch (error) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleAddResource = async (e) => {
    e.preventDefault()
    
    if (!newResource.resource_name) {
      toast.error('Resource name is required')
      return
    }
    if (!newResource.resource_type) {
      toast.error('Resource type is required')
      return
    }
    if (newResource.total_quantity <= 0) {
      toast.error('Total quantity must be greater than 0')
      return
    }
    
    try {
      const response = await resourceService.addResource(newResource)
      if (response.code === 200) {
        toast.success('✨ Resource added successfully!')
        setShowAddModal(false)
        setNewResource({
          resource_name: '',
          resource_type: '',
          description: '',
          total_quantity: 0,
          available_quantity: 0,
          location: '',
          costPerHour: 0
        })
        fetchData()
      } else {
        toast.error(response.message || 'Failed to add resource')
      }
    } catch (error) {
      console.error('Add resource error:', error)
      toast.error(error.response?.data?.message || 'Error adding resource')
    }
  }

  const handleUpdateResource = async (e) => {
    e.preventDefault()
    try {
      const response = await resourceService.updateResource(editingResource._id, editingResource)
      if (response.code === 200) {
        toast.success('✅ Resource updated successfully!')
        setShowEditModal(false)
        setEditingResource(null)
        fetchData()
      } else {
        toast.error(response.message || 'Failed to update resource')
      }
    } catch (error) {
      toast.error('Error updating resource')
    }
  }

  // Update User - Only Super Admin (role 3) can edit users
  const handleUpdateUser = async (e) => {
    e.preventDefault()
    
    // Check if user is Super Admin
    if (userRoleNum < 3) {
      toast.error('❌ Only Super Admin can edit users!')
      return
    }
    
    try {
      const response = await userService.updateUser(editingUser.id, editingUser)
      if (response.code === 200) {
        toast.success('👤 User updated successfully!')
        setShowEditUserModal(false)
        setEditingUser(null)
        fetchData()
      } else {
        toast.error(response.message || 'Failed to update user')
      }
    } catch (error) {
      toast.error('Error updating user')
    }
  }

  const handleDeleteResource = async (id) => {
    if (window.confirm('⚠️ Are you sure you want to delete this resource?')) {
      try {
        const response = await resourceService.deleteResource(id)
        if (response.code === 200) {
          toast.success('🗑️ Resource deleted successfully!')
          fetchData()
        } else {
          toast.error(response.message || 'Failed to delete resource')
        }
      } catch (error) {
        toast.error('Error deleting resource')
      }
    }
  }

  const handleDeleteUser = async (id) => {
    if (window.confirm('⚠️ Are you sure you want to delete this user?')) {
      try {
        const response = await userService.deleteUser(id)
        if (response.code === 200) {
          toast.success('👤 User deleted successfully!')
          fetchData()
        } else {
          toast.error(response.message || 'Failed to delete user')
        }
      } catch (error) {
        toast.error('Error deleting user')
      }
    }
  }

  const handleCancelBooking = async (id) => {
    if (window.confirm('⚠️ Cancel this booking?')) {
      try {
        const response = await bookingService.cancelBooking(id)
        if (response.code === 200) {
          toast.success('❌ Booking cancelled successfully!')
          fetchData()
        } else {
          toast.error(response.message || 'Failed to cancel booking')
        }
      } catch (error) {
        toast.error('Error cancelling booking')
      }
    }
  }

  const handleBulkEmbeddings = async () => {
    toast.loading('Creating vector embeddings...', { duration: 2000 })
    try {
      const response = await resourceService.bulkEmbeddings()
      if (response.code === 200) {
        toast.success('🧠 Vector embeddings created successfully!')
      } else {
        toast.error(response.message || 'Failed to create embeddings')
      }
    } catch (error) {
      toast.error('Error creating embeddings')
    }
  }

  const getStatusBadge = (status) => {
    if (status === 1) return 'badge-success'
    if (status === 2) return 'badge-danger'
    return 'badge-warning'
  }

  const getStatusText = (status) => {
    if (status === 1) return 'Confirmed'
    if (status === 2) return 'Cancelled'
    return 'Completed'
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <div className="loading-text">🚀 Loading admin dashboard...</div>
      </div>
    )
  }

  return (
    <div className="container">
      {/* Header Section */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        borderRadius: '24px',
        padding: '30px',
        marginBottom: '30px',
        color: 'white'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>
              👑 Welcome, {userName || 'Admin'}!
            </h1>
            <p style={{ opacity: 0.9 }}>Manage your resources, users, and bookings from one place</p>
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '10px 24px',
            borderRadius: '30px',
            backdropFilter: 'blur(10px)',
            fontWeight: 'bold'
          }}>
            {userRoleNum === 3 ? '🌟 Super Admin' : '👑 Admin'}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-value">{resources.length}</div>
          <div className="stat-label">Total Resources</div>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #48bb78, #38a169)' }}>
          <div className="stat-icon">👥</div>
          <div className="stat-value">{users.length}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #ed8936, #dd6b20)' }}>
          <div className="stat-icon">📋</div>
          <div className="stat-value">{bookings.filter(b => b.status === 1).length}</div>
          <div className="stat-label">Active Bookings</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '30px',
        flexWrap: 'wrap',
        background: 'white',
        padding: '8px',
        borderRadius: '60px',
        boxShadow: '0 5px 15px rgba(0,0,0,0.08)'
      }}>
        <button
          onClick={() => setActiveTab('resources')}
          style={{
            padding: '12px 28px',
            borderRadius: '40px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '600',
            background: activeTab === 'resources' ? 'linear-gradient(135deg, #667eea, #764ba2)' : '#f0f0f0',
            color: activeTab === 'resources' ? 'white' : '#333',
            transition: 'all 0.3s ease'
          }}
        >
          📦 Resources
        </button>
        <button
          onClick={() => setActiveTab('users')}
          style={{
            padding: '12px 28px',
            borderRadius: '40px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '600',
            background: activeTab === 'users' ? 'linear-gradient(135deg, #667eea, #764ba2)' : '#f0f0f0',
            color: activeTab === 'users' ? 'white' : '#333',
            transition: 'all 0.3s ease'
          }}
        >
          👥 Users
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          style={{
            padding: '12px 28px',
            borderRadius: '40px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '600',
            background: activeTab === 'bookings' ? 'linear-gradient(135deg, #667eea, #764ba2)' : '#f0f0f0',
            color: activeTab === 'bookings' ? 'white' : '#333',
            transition: 'all 0.3s ease'
          }}
        >
          📋 Bookings
        </button>
        <button
          onClick={handleBulkEmbeddings}
          style={{
            padding: '12px 28px',
            borderRadius: '40px',
            border: 'none',
            cursor: 'pointer',
            fontWeight: '600',
            background: '#ed8936',
            color: 'white',
            transition: 'all 0.3s ease'
          }}
        >
          🧠 Create Vector Embeddings
        </button>
      </div>

      {/* Resources Tab */}
      {activeTab === 'resources' && (
        <div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-success"
            style={{ marginBottom: '20px', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: '#48bb78', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer' }}
          >
            ➕ Add New Resource
          </button>
          
          {resources.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3 className="empty-title">No Resources Yet</h3>
              <p className="empty-text">Click "Add New Resource" to create your first resource</p>
            </div>
          ) : (
            <div className="table-container" style={{ overflowX: 'auto', background: 'white', borderRadius: '20px', padding: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white' }}>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Name</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Type</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Total</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Available</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Booked</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Cost/Hour</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {resources.map((resource) => {
                    const booked = resource.totalQuantity - resource.availableQuantity
                    return (
                      <tr key={resource._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                        <td style={{ padding: '12px' }}><strong>{resource.resourceName}</strong></td>
                        <td style={{ padding: '12px' }}><span style={{ background: '#e0e7ff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px' }}>{resource.resourceType}</span></td>
                        <td style={{ padding: '12px' }}>{resource.totalQuantity}</td>
                        <td style={{ padding: '12px', color: resource.availableQuantity > 0 ? '#48bb78' : '#f56565', fontWeight: 'bold' }}>{resource.availableQuantity}</td>
                        <td style={{ padding: '12px', color: booked > 0 ? '#ed8936' : '#666' }}>{booked}</td>
                        <td style={{ padding: '12px' }}>₹{resource.costPerHour || 0}</td>
                        <td style={{ padding: '12px' }}>
                          <button
                            onClick={() => { setEditingResource(resource); setShowEditModal(true); }}
                            style={{ padding: '6px 14px', background: '#4299e1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginRight: '8px' }}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDeleteResource(resource._id)}
                            style={{ padding: '6px 14px', background: '#f56565', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                          >
                            🗑️ Delete
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Users Tab - With Edit option for Super Admin */}
      {activeTab === 'users' && (
        <div>
          {users.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <h3 className="empty-title">No Users Found</h3>
              <p className="empty-text">Users will appear here after registration</p>
            </div>
          ) : (
            <div className="table-container" style={{ overflowX: 'auto', background: 'white', borderRadius: '20px', padding: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white' }}>
                    <th style={{ padding: '15px', textAlign: 'left' }}>ID</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Name</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Email</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Phone</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Role</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '12px' }}>#{user.id}</td>
                      <td style={{ padding: '12px' }}><strong>{user.fullname}</strong></td>
                      <td style={{ padding: '12px' }}>{user.email}</td>
                      <td style={{ padding: '12px' }}>{user.phone}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          background: user.role === 1 ? '#48bb78' : user.role === 2 ? '#4299e1' : '#ed8936',
                          color: 'white',
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px'
                        }}>
                          {user.role === 1 ? 'User' : user.role === 2 ? 'Admin' : 'Super Admin'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {/* Edit Button - Only for Super Admin (role 3) */}
                        {userRoleNum === 3 && (
                          <button
                            onClick={() => { setEditingUser(user); setShowEditUserModal(true); }}
                            style={{ padding: '6px 14px', background: '#4299e1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginRight: '8px' }}
                          >
                            ✏️ Edit
                          </button>
                        )}
                        {/* Delete Button - Admin and Super Admin can delete */}
                        {(userRoleNum === 2 || userRoleNum === 3) && (
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            style={{ padding: '6px 14px', background: '#f56565', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                          >
                            🗑️ Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div>
          {bookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3 className="empty-title">No Bookings Yet</h3>
              <p className="empty-text">Bookings will appear here when users make reservations</p>
            </div>
          ) : (
            <div className="table-container" style={{ overflowX: 'auto', background: 'white', borderRadius: '20px', padding: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white' }}>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Reference</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Resource</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Quantity</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Start Time</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>End Time</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Status</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '12px' }}><strong>{booking.bookingReference}</strong></td>
                      <td style={{ padding: '12px' }}>{booking.resourceName}</td>
                      <td style={{ padding: '12px' }}>{booking.quantity}</td>
                      <td style={{ padding: '12px' }}>{new Date(booking.startTime).toLocaleString()}</td>
                      <td style={{ padding: '12px' }}>{new Date(booking.endTime).toLocaleString()}</td>
                      <td style={{ padding: '12px' }}>
                        <span className={getStatusBadge(booking.status)} style={{
                          background: booking.status === 1 ? '#48bb78' : '#f56565',
                          color: 'white',
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px'
                        }}>
                          {getStatusText(booking.status)}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {booking.status === 1 && (
                          <button
                            onClick={() => handleCancelBooking(booking._id)}
                            style={{ padding: '6px 14px', background: '#ed8936', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                          >
                            ❌ Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add Resource Modal */}
      {showAddModal && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '24px', padding: '30px', width: '90%', maxWidth: '500px' }}>
            <h2 style={{ marginBottom: '20px' }}>✨ Add New Resource</h2>
            <form onSubmit={handleAddResource}>
              <input type="text" placeholder="Resource Name" className="input" value={newResource.resource_name} onChange={(e) => setNewResource({...newResource, resource_name: e.target.value})} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <input type="text" placeholder="Resource Type" className="input" value={newResource.resource_type} onChange={(e) => setNewResource({...newResource, resource_type: e.target.value})} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <textarea placeholder="Description" className="input" rows="3" value={newResource.description} onChange={(e) => setNewResource({...newResource, description: e.target.value})} style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <input type="text" placeholder="Location" className="input" value={newResource.location} onChange={(e) => setNewResource({...newResource, location: e.target.value})} style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <input type="number" placeholder="Total Quantity" className="input" value={newResource.total_quantity} onChange={(e) => setNewResource({...newResource, total_quantity: parseInt(e.target.value) || 0})} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <input type="number" placeholder="Available Quantity" className="input" value={newResource.available_quantity} onChange={(e) => setNewResource({...newResource, available_quantity: parseInt(e.target.value) || 0})} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <input type="number" placeholder="Cost Per Hour (₹)" className="input" value={newResource.costPerHour} onChange={(e) => setNewResource({...newResource, costPerHour: parseInt(e.target.value) || 0})} style={{ width: '100%', padding: '12px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} style={{ flex: 1, padding: '12px', background: '#f56565', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #48bb78, #38a169)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Add Resource</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Resource Modal */}
      {showEditModal && editingResource && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '24px', padding: '30px', width: '90%', maxWidth: '500px' }}>
            <h2 style={{ marginBottom: '20px' }}>✏️ Edit Resource</h2>
            <form onSubmit={handleUpdateResource}>
              <input type="text" placeholder="Resource Name" className="input" value={editingResource.resourceName} onChange={(e) => setEditingResource({...editingResource, resourceName: e.target.value})} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <input type="text" placeholder="Resource Type" className="input" value={editingResource.resourceType} onChange={(e) => setEditingResource({...editingResource, resourceType: e.target.value})} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <textarea placeholder="Description" className="input" rows="3" value={editingResource.description || ''} onChange={(e) => setEditingResource({...editingResource, description: e.target.value})} style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <input type="text" placeholder="Location" className="input" value={editingResource.location || ''} onChange={(e) => setEditingResource({...editingResource, location: e.target.value})} style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <input type="number" placeholder="Total Quantity" className="input" value={editingResource.totalQuantity} onChange={(e) => setEditingResource({...editingResource, totalQuantity: parseInt(e.target.value)})} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <input type="number" placeholder="Available Quantity" className="input" value={editingResource.availableQuantity} onChange={(e) => setEditingResource({...editingResource, availableQuantity: parseInt(e.target.value)})} required style={{ width: '100%', padding: '12px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <input type="number" placeholder="Cost Per Hour (₹)" className="input" value={editingResource.costPerHour || 0} onChange={(e) => setEditingResource({...editingResource, costPerHour: parseInt(e.target.value)})} style={{ width: '100%', padding: '12px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '10px' }} />
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowEditModal(false)} style={{ flex: 1, padding: '12px', background: '#f56565', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Update Resource</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal - Only Super Admin */}
      {showEditUserModal && editingUser && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '24px', padding: '30px', width: '90%', maxWidth: '500px' }}>
            <h2 style={{ marginBottom: '20px' }}>✏️ Edit User</h2>
            <p style={{ color: '#ed8936', marginBottom: '20px', fontSize: '14px' }}>
              ⚠️ Only Super Admin can edit user details
            </p>
            <form onSubmit={handleUpdateUser}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Full Name</label>
                <input
                  type="text"
                  className="input"
                  value={editingUser.fullname}
                  onChange={(e) => setEditingUser({...editingUser, fullname: e.target.value})}
                  required
                  style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '10px' }}
                />
              </div>
              
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Email</label>
                <input
                  type="email"
                  className="input"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({...editingUser, email: e.target.value})}
                  required
                  style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '10px' }}
                />
              </div>
              
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Phone</label>
                <input
                  type="tel"
                  className="input"
                  value={editingUser.phone}
                  onChange={(e) => setEditingUser({...editingUser, phone: e.target.value})}
                  required
                  style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '10px' }}
                />
              </div>
              
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Password (leave blank to keep current)</label>
                <input
                  type="password"
                  className="input"
                  value={editingUser.password || ''}
                  onChange={(e) => setEditingUser({...editingUser, password: e.target.value})}
                  placeholder="Enter new password"
                  style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '10px' }}
                />
              </div>
              
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Role</label>
                <select
                  className="input"
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({...editingUser, role: parseInt(e.target.value)})}
                  style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '10px' }}
                >
                  <option value="1">User</option>
                  <option value="2">Admin</option>
                  <option value="3">Super Admin</option>
                </select>
              </div>
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowEditUserModal(false)} style={{ flex: 1, padding: '12px', background: '#ccc', color: '#333', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Update User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPanel