import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiFileText, FiLogOut, FiMenu, FiX, FiLayout } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    setMobileMenuOpen(false)
  }

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMobileMenu}>
          <span className="navbar-logo-icon">
            <FiFileText />
          </span>
          <span className="gradient-text">InsightDOC</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/dashboard">
                <FiLayout /> Dashboard
              </Link>
              <div className="nav-user">
                <div className="nav-user-avatar">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="nav-user-name">{user.name || user.email}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-secondary nav-btn">
                <FiLogOut /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary nav-btn">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary nav-btn">
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle Button */}
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="mobile-menu">
          {user ? (
            <>
              <div className="nav-user" style={{ alignSelf: 'flex-start', marginBottom: '8px' }}>
                <div className="nav-user-avatar">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="nav-user-name">{user.name || user.email}</span>
              </div>
              <Link to="/dashboard" onClick={closeMobileMenu}>
                <FiLayout style={{ marginRight: '6px' }} /> Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="btn btn-secondary nav-btn"
                style={{ width: '100%', marginTop: '8px' }}
              >
                <FiLogOut /> Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-secondary nav-btn"
                onClick={closeMobileMenu}
                style={{ width: '100%', textAlign: 'center' }}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary nav-btn"
                onClick={closeMobileMenu}
                style={{ width: '100%', textAlign: 'center' }}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}

export default Navbar
