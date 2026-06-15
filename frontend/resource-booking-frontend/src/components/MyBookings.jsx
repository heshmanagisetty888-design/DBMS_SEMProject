import React, { useState, useEffect } from 'react'
import { bookingService } from '../services/api'
import toast from 'react-hot-toast'

const MyBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      const response = await bookingService.getMyBookings()
      if (response.code === 200) {
        setBookings(response.bookings || [])
      }
    } catch (error) {
      toast.error('Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        const response = await bookingService.cancelBooking(id)
        if (response.code === 200) {
          toast.success('✅ Booking cancelled successfully!')
          fetchBookings()
        } else {
          toast.error(response.message || 'Cancellation failed')
        }
      } catch (error) {
        toast.error('Error cancelling booking')
      }
    }
  }

  const getStatusBadge = (status) => {
    if (status === 1) return 'badge badge-success'
    if (status === 2) return 'badge badge-danger'
    return 'badge badge-warning'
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
        <div className="loading-text">📋 Loading your bookings...</div>
      </div>
    )
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>
          <span className="gradient-text">📋 My Bookings</span>
        </h1>
        <p style={{ color: '#666' }}>View and manage all your resource bookings</p>
      </div>

      {bookings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3 className="empty-title">No Bookings Yet</h3>
          <p className="empty-text">You haven't made any bookings. Start exploring resources!</p>
          <button onClick={() => window.location.href = '/resources'} className="btn-primary">
            Browse Resources
          </button>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="modern-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Resource</th>
                <th>Quantity</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking._id}>
                  <td><strong>{booking.bookingReference}</strong></td>
                  <td>{booking.resourceName}</td>
                  <td>{booking.quantity}</td>
                  <td>{new Date(booking.startTime).toLocaleString()}</td>
                  <td>{new Date(booking.endTime).toLocaleString()}</td>
                  <td>
                    <span className={getStatusBadge(booking.status)}>
                      {getStatusText(booking.status)}
                    </span>
                  </td>
                  <td>
                    {booking.status === 1 && (
                      <button 
                        onClick={() => handleCancel(booking._id)} 
                        className="btn-danger"
                        style={{ padding: '6px 16px', fontSize: '12px' }}
                      >
                        Cancel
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
  )
}

export default MyBookings