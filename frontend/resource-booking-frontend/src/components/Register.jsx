import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authService } from '../services/api'

const Register = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    phone: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    // Basic validation
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    try {
      const response = await authService.signup(formData)
      
      if (response.code === 200) {
        toast.success('🎉 Account created successfully! Please login.')
        setTimeout(() => {
          navigate('/login')
        }, 1500)
      } else {
        toast.error(response.message || 'Registration failed')
      }
    } catch (error) {
      toast.error('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      {/* Animated Background */}
      <div style={styles.bgAnimation}>
        <div style={styles.gradientBg}></div>
      </div>

      <div style={styles.card}>
        {/* Left Panel - Brand Section */}
        <div style={styles.leftPanel}>
          <div style={styles.logoSection}>
            <div style={styles.logoIcon}>📚</div>
            <h2 style={styles.logoText}>Resource<span style={styles.logoHighlight}>Booking</span></h2>
            <p style={styles.tagline}>Join us and start managing resources efficiently</p>
          </div>

          <div style={styles.benefits}>
            <h3 style={styles.benefitsTitle}>Why Join Us?</h3>
            <div style={styles.benefitList}>
              <div style={styles.benefitItem}>
                <span style={styles.benefitIcon}>✓</span>
                <span>Easy Resource Booking</span>
              </div>
              <div style={styles.benefitItem}>
                <span style={styles.benefitIcon}>✓</span>
                <span>Real-time Availability</span>
              </div>
              <div style={styles.benefitItem}>
                <span style={styles.benefitIcon}>✓</span>
                <span>24/7 Customer Support</span>
              </div>
              <div style={styles.benefitItem}>
                <span style={styles.benefitIcon}>✓</span>
                <span>Role-Based Access Control</span>
              </div>
              <div style={styles.benefitItem}>
                <span style={styles.benefitIcon}>✓</span>
                <span>Secure & Reliable</span>
              </div>
            </div>
          </div>

          <div style={styles.existingUser}>
            <p>Already have an account? <Link to="/login" style={styles.loginLink}>Sign In</Link></p>
          </div>
        </div>

        {/* Right Panel - Registration Form */}
        <div style={styles.rightPanel}>
          <div style={styles.header}>
            <h1 style={styles.title}>Create Account</h1>
            <p style={styles.subtitle}>Fill in your details to get started</p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Full Name Input */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <span style={styles.labelIcon}>👤</span>
                Full Name
              </label>
              <input
                type="text"
                name="fullname"
                value={formData.fullname}
                onChange={handleChange}
                required
                placeholder="Enter your full name"
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>

            {/* Email Input */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <span style={styles.labelIcon}>📧</span>
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter your email"
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>

            {/* Phone Number Input */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <span style={styles.labelIcon}>📱</span>
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="Enter your phone number"
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>

            {/* Password Input */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <span style={styles.labelIcon}>🔒</span>
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Create a strong password"
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
              <p style={styles.hint}>Password must be at least 6 characters</p>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              style={loading ? {...styles.button, ...styles.buttonDisabled} : styles.button}
              onMouseEnter={(e) => !loading && (e.target.style.transform = 'translateY(-2px)')}
              onMouseLeave={(e) => !loading && (e.target.style.transform = 'translateY(0)')}
            >
              {loading ? (
                <span style={styles.loadingSpinner}>
                  <span style={styles.spinner}></span> Creating account...
                </span>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>

          {/* Terms and Conditions */}
          <div style={styles.terms}>
            <p>
              By signing up, you agree to our{' '}
              <a href="#" style={styles.termsLink}>Terms of Service</a> and{' '}
              <a href="#" style={styles.termsLink}>Privacy Policy</a>
            </p>
          </div>

          {/* Team Footer */}
          <div style={styles.teamFooter}>
            <p style={styles.teamTitle}>🎓 Project by:</p>
            <div style={styles.teamMembers}>
              <div style={styles.teamMember}>
                <span style={styles.memberIcon}>👨‍💻</span>
                <span style={styles.memberName}>N Heshma Sai</span>
                <span style={styles.memberId}>(2500031427)</span>
              </div>
              <div style={styles.teamMember}>
                <span style={styles.memberIcon}>👩‍💻</span>
                <span style={styles.memberName}>Prashanthi Lakshmi</span>
                <span style={styles.memberId}>(2500030676)</span>
              </div>
              <div style={styles.teamMember}>
                <span style={styles.memberIcon}>👩‍💻</span>
                <span style={styles.memberName}>Srujana sri</span>
                <span style={styles.memberId}>(2500030408)</span>
              </div>
            </div>
            <p style={styles.copyright}>© 2026 Resource Booking System | All Rights Reserved</p>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)'
  },
  bgAnimation: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 0,
    overflow: 'hidden'
  },
  gradientBg: {
    position: 'absolute',
    width: '200%',
    height: '200%',
    top: '-50%',
    left: '-50%',
    background: 'radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)',
    animation: 'rotate 20s linear infinite'
  },
  card: {
    display: 'flex',
    maxWidth: '1200px',
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.98)',
    borderRadius: '30px',
    overflow: 'hidden',
    boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
    animation: 'fadeInUp 0.6s ease-out',
    zIndex: 1,
    backdropFilter: 'blur(10px)'
  },
  leftPanel: {
    flex: 1,
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    padding: '50px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    color: 'white'
  },
  logoSection: {
    textAlign: 'center',
    marginBottom: '40px',
    animation: 'slideInLeft 0.6s ease-out'
  },
  logoIcon: {
    fontSize: '70px',
    marginBottom: '20px',
    animation: 'bounce 2s infinite'
  },
  logoText: {
    fontSize: '32px',
    marginBottom: '10px',
    fontWeight: 'bold'
  },
  logoHighlight: {
    color: '#ffd700'
  },
  tagline: {
    fontSize: '14px',
    opacity: 0.9
  },
  benefits: {
    marginBottom: '40px',
    animation: 'slideInLeft 0.6s ease-out 0.2s both'
  },
  benefitsTitle: {
    fontSize: '18px',
    marginBottom: '20px',
    fontWeight: '600'
  },
  benefitList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  benefitItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '14px'
  },
  benefitIcon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: '50%',
    fontSize: '12px'
  },
  existingUser: {
    textAlign: 'center',
    padding: '15px',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: '12px',
    fontSize: '14px'
  },
  loginLink: {
    color: '#ffd700',
    textDecoration: 'none',
    fontWeight: 'bold'
  },
  rightPanel: {
    flex: 1,
    padding: '50px',
    backgroundColor: 'white',
    display: 'flex',
    flexDirection: 'column'
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
    animation: 'slideInRight 0.6s ease-out'
  },
  title: {
    fontSize: '32px',
    marginBottom: '10px',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  subtitle: {
    color: '#666',
    fontSize: '14px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    marginBottom: '20px'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#555',
    fontWeight: '500',
    fontSize: '14px'
  },
  labelIcon: {
    fontSize: '16px'
  },
  input: {
    width: '100%',
    padding: '14px',
    border: '2px solid #e0e0e0',
    borderRadius: '12px',
    fontSize: '15px',
    transition: 'all 0.3s ease',
    outline: 'none',
    boxSizing: 'border-box'
  },
  hint: {
    fontSize: '11px',
    color: '#999',
    marginTop: '4px'
  },
  button: {
    width: '100%',
    padding: '14px',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    marginTop: '10px'
  },
  buttonDisabled: {
    opacity: 0.7,
    cursor: 'not-allowed'
  },
  loadingSpinner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px'
  },
  spinner: {
    width: '18px',
    height: '18px',
    border: '2px solid white',
    borderTop: '2px solid transparent',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite'
  },
  terms: {
    textAlign: 'center',
    fontSize: '11px',
    color: '#999',
    marginTop: '20px'
  },
  termsLink: {
    color: '#667eea',
    textDecoration: 'none'
  },
  teamFooter: {
    marginTop: '30px',
    paddingTop: '20px',
    borderTop: '1px solid #e0e0e0',
    textAlign: 'center'
  },
  teamTitle: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#555',
    marginBottom: '10px'
  },
  teamMembers: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '15px'
  },
  teamMember: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontSize: '11px',
    color: '#666'
  },
  memberIcon: {
    fontSize: '12px'
  },
  memberName: {
    fontWeight: '500'
  },
  memberId: {
    color: '#888',
    fontSize: '10px'
  },
  copyright: {
    fontSize: '10px',
    color: '#999',
    marginTop: '10px'
  }
}

// Add CSS animations
const styleSheet = document.createElement("style")
styleSheet.textContent = `
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes slideInLeft {
    from {
      opacity: 0;
      transform: translateX(-50px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(50px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  @keyframes bounce {
    0%, 100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-10px);
    }
  }
  
  @keyframes rotate {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
  
  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
  
  input:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102,126,234,0.1);
  }
`
document.head.appendChild(styleSheet)

export default Register