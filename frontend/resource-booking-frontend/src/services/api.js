import axios from 'axios'
import toast from 'react-hot-toast'

const API_BASE_URL = 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Token = token
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
      toast.error('Session expired. Please login again.')
    }
    return Promise.reject(error)
  }
)

// ==================== AUTH SERVICES (Spring Boot - PostgreSQL) ====================
export const authService = {
  signin: async (data) => {
    const response = await api.post('/authservice/signin', data)
    return response.data
  },
  signup: async (data) => {
    const response = await api.post('/authservice/signup', data)
    return response.data
  },
  getProfile: async () => {
    const response = await api.get('/authservice/profile')
    return response.data
  },
  getUserInfo: async () => {
    const response = await api.get('/authservice/uinfo')
    return response.data
  }
}

// ==================== RESOURCE SERVICES (Node.js - MongoDB) ====================
export const resourceService = {
  getAllResources: async () => {
    const response = await api.get('/resource/getall')
    return response.data
  },
  
  getAvailableResources: async () => {
    const response = await api.get('/resource/available')
    return response.data
  },
  
  getResourceById: async (id) => {
    const response = await api.get(`/resource/getbyid/${id}`)
    return response.data
  },
  
  addResource: async (data) => {
    console.log('📦 Adding resource with data:', data)
    
    // Convert snake_case (frontend) to camelCase (backend)
    const payload = {
      resourceName: data.resource_name,
      resourceType: data.resource_type,
      description: data.description || '',
      totalQuantity: Number(data.total_quantity),
      availableQuantity: Number(data.available_quantity),
      location: data.location || '',
      costPerHour: Number(data.costPerHour) || 0
    }
    
    console.log('📤 Sending to backend:', payload)
    const response = await api.post('/resource/add', payload)
    return response.data
  },
  
  updateResource: async (id, data) => {
    console.log('✏️ Updating resource:', id, data)
    
    const payload = {
      resourceName: data.resourceName || data.resource_name,
      resourceType: data.resourceType || data.resource_type,
      description: data.description || '',
      totalQuantity: Number(data.totalQuantity || data.total_quantity),
      availableQuantity: Number(data.availableQuantity || data.available_quantity),
      location: data.location || '',
      costPerHour: Number(data.costPerHour) || 0
    }
    
    const response = await api.put(`/resource/update/${id}`, payload)
    return response.data
  },
  
  deleteResource: async (id) => {
    const response = await api.delete(`/resource/delete/${id}`)
    return response.data
  },
  
  searchResources: async (query, limit = 10) => {
    const response = await api.get(`/resource/search/${encodeURIComponent(query)}/${limit}`)
    return response.data
  },
  
  bulkEmbeddings: async () => {
    const response = await api.post('/resource/bulkembeddings')
    return response.data
  }
}

// ==================== BOOKING SERVICES (Node.js - MongoDB) ====================
export const bookingService = {
  bookResource: async (data) => {
    const response = await api.post('/booking/book', data)
    return response.data
  },
  getMyBookings: async () => {
    const response = await api.get('/booking/mybookings')
    return response.data
  },
  cancelBooking: async (id) => {
    const response = await api.put(`/booking/cancel/${id}`)
    return response.data
  },
  getAllBookings: async () => {
    const response = await api.get('/booking/all')
    return response.data
  },
  getBookingById: async (id) => {
    const response = await api.get(`/booking/get/${id}`)
    return response.data
  }
}

// ==================== USER SERVICES (Spring Boot - PostgreSQL) ====================
export const userService = {
  getAllUsers: async (page = 1, limit = 100) => {
    const response = await api.get(`/authservice/getallusers/${page}/${limit}`)
    return response.data
  },
  getUserById: async (id) => {
    const response = await api.get(`/authservice/getuser/${id}`)
    return response.data
  },
  saveUser: async (data) => {
    const response = await api.post('/authservice/saveuser', {
      fullname: data.fullname,
      email: data.email,
      password: data.password,
      phone: data.phone,
      role: data.role || 1,
      status: 1
    })
    return response.data
  },
  updateUser: async (id, data) => {
    const response = await api.put(`/authservice/updateuser/${id}`, {
      fullname: data.fullname,
      email: data.email,
      password: data.password,
      phone: data.phone,
      role: data.role || 1
    })
    return response.data
  },
  deleteUser: async (id) => {
    const response = await api.delete(`/authservice/deleteuser/${id}`)
    return response.data
  }
}

export default api