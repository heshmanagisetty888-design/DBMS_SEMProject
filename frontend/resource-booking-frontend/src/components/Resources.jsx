import React, { useState, useEffect } from 'react'
import { resourceService, bookingService } from '../services/api'
import toast from 'react-hot-toast'

const Resources = () => {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [selectedResource, setSelectedResource] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [bookingData, setBookingData] = useState({
    resourceId: '',
    quantity: 1,
    startTime: '',
    endTime: '',
    purpose: ''
  })

  useEffect(() => {
    fetchResources()
  }, [])

  const fetchResources = async () => {
    try {
      const response = await resourceService.getAllResources()
      if (response.code === 200) {
        setResources(response.resources || [])
      }
    } catch (error) {
      toast.error('Failed to load resources')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchResources()
      return
    }
    
    setSearching(true)
    try {
      const response = await resourceService.searchResources(searchQuery, 20)
      if (response.code === 200 && response.results) {
        const searchResults = response.results.map(r => r.resourceId)
        setResources(searchResults)
      }
    } catch (error) {
      toast.error('Search failed')
    } finally {
      setSearching(false)
    }
  }

  const handleBookClick = (resource) => {
    if (resource.availableQuantity === 0) {
      toast.error('Resource not available')
      return
    }
    setSelectedResource(resource)
    setBookingData({
      resourceId: resource._id,
      quantity: 1,
      startTime: '',
      endTime: '',
      purpose: ''
    })
    setShowBookingModal(true)
  }

  const handleBookingSubmit = async (e) => {
    e.preventDefault()
    
    const payload = {
      resourceId: bookingData.resourceId,
      quantity: bookingData.quantity,
      purpose: bookingData.purpose || ''
    }
    
    if (bookingData.startTime && bookingData.endTime) {
      payload.startTime = bookingData.startTime
      payload.endTime = bookingData.endTime
    }
    
    try {
      const response = await bookingService.bookResource(payload)
      if (response.code === 200) {
        toast.success('🎉 Resource booked successfully!')
        setShowBookingModal(false)
        fetchResources()
      } else {
        toast.error(response.message || 'Booking failed')
      }
    } catch (error) {
      toast.error('Error booking resource')
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <div className="loading-text">✨ Loading amazing resources for you...</div>
      </div>
    )
  }

  return (
    <div className="container">
      {/* Header with Search */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '30px',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>
            <span className="gradient-text">✨ Available Resources</span>
          </h1>
          <p style={{ color: '#666' }}>Discover and book the perfect resources for your needs</p>
        </div>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="🔍 Search resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="input"
            style={{ width: '250px' }}
          />
          <button 
            onClick={handleSearch} 
            className="btn-primary"
            disabled={searching}
          >
            {searching ? 'Searching...' : '🔍 Search'}
          </button>
        </div>
      </div>

      {/* Resource Grid */}
      {resources.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3 className="empty-title">No Resources Found</h3>
          <p className="empty-text">Try searching with different keywords or check back later</p>
          <button onClick={fetchResources} className="btn-primary">Refresh Resources</button>
        </div>
      ) : (
        <div className="resource-grid">
          {resources.map((resource) => (
            <div key={resource._id} className="resource-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                <h3 style={{ fontSize: '18px', color: '#333' }}>{resource.resourceName}</h3>
                <span className={resource.availableQuantity > 0 ? 'badge badge-success' : 'badge badge-danger'}>
                  {resource.availableQuantity > 0 ? 'Available' : 'Out of Stock'}
                </span>
              </div>
              
              <p style={{ color: '#666', marginBottom: '8px' }}>
                <strong>📌 Type:</strong> {resource.resourceType}
              </p>
              <p style={{ color: '#666', marginBottom: '8px' }}>
                <strong>📊 Total:</strong> {resource.totalQuantity}
              </p>
              <p style={{ color: '#666', marginBottom: '8px' }}>
                <strong>✅ Available:</strong> {' '}
                <span style={{ color: resource.availableQuantity > 0 ? '#48bb78' : '#f56565', fontWeight: 'bold' }}>
                  {resource.availableQuantity}
                </span>
              </p>
              {resource.costPerHour > 0 && (
                <p style={{ color: '#666', marginBottom: '8px' }}>
                  <strong>💰 Cost:</strong> ₹{resource.costPerHour}/hour
                </p>
              )}
              {resource.location && (
                <p style={{ color: '#666', marginBottom: '8px' }}>
                  <strong>📍 Location:</strong> {resource.location}
                </p>
              )}
              {resource.description && (
                <p style={{ color: '#888', fontSize: '13px', marginTop: '10px' }}>
                  {resource.description}
                </p>
              )}
              
              <button
                onClick={() => handleBookClick(resource)}
                disabled={resource.availableQuantity === 0}
                className="btn-primary"
                style={{
                  marginTop: '15px',
                  width: '100%',
                  opacity: resource.availableQuantity === 0 ? 0.5 : 1
                }}
              >
                {resource.availableQuantity > 0 ? '📖 Book Now' : '❌ Not Available'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {showBookingModal && selectedResource && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 style={{ marginBottom: '20px', color: '#333' }}>
              📖 Book {selectedResource.resourceName}
            </h2>
            <form onSubmit={handleBookingSubmit}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Quantity</label>
                <input
                  type="number"
                  className="input"
                  value={bookingData.quantity}
                  onChange={(e) => setBookingData({...bookingData, quantity: parseInt(e.target.value)})}
                  min="1"
                  max={selectedResource.availableQuantity}
                  required
                />
                <small style={{ color: '#666' }}>Max available: {selectedResource.availableQuantity}</small>
              </div>
              
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Start Time</label>
                <input
                  type="datetime-local"
                  className="input"
                  value={bookingData.startTime}
                  onChange={(e) => setBookingData({...bookingData, startTime: e.target.value})}
                />
              </div>
              
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>End Time</label>
                <input
                  type="datetime-local"
                  className="input"
                  value={bookingData.endTime}
                  onChange={(e) => setBookingData({...bookingData, endTime: e.target.value})}
                />
              </div>
              
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Purpose</label>
                <textarea
                  className="input"
                  rows="3"
                  value={bookingData.purpose}
                  onChange={(e) => setBookingData({...bookingData, purpose: e.target.value})}
                  placeholder="Why do you need this resource?"
                />
              </div>
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowBookingModal(false)} className="btn-danger" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn-success" style={{ flex: 1 }}>Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Resources