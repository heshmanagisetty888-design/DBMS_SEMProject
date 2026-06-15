import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'
import Resources from './components/Resources'
import MyBookings from './components/MyBookings'
import AdminPanel from './components/AdminPanel'
import Navbar from './components/Navbar'

function App() {
  const token = localStorage.getItem('token')
  const userRole = localStorage.getItem('userRole')
  const isLoggedIn = token && token !== '' && token !== 'null' && token !== 'undefined'

  return (
    <Router>
      <Toaster position="top-right" />
      {isLoggedIn && <Navbar />}
      <Routes>
        <Route path="/login" element={!isLoggedIn ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!isLoggedIn ? <Register /> : <Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={isLoggedIn ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/resources" element={isLoggedIn ? <Resources /> : <Navigate to="/login" />} />
        <Route path="/my-bookings" element={isLoggedIn ? <MyBookings /> : <Navigate to="/login" />} />
        <Route path="/admin" element={isLoggedIn && parseInt(userRole) >= 2 ? <AdminPanel /> : <Navigate to="/dashboard" />} />
        <Route path="/" element={<Navigate to={isLoggedIn ? "/dashboard" : "/login"} />} />
      </Routes>
    </Router>
  )
}

export default App