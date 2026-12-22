import React, { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import * as api from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const data = await api.getMe()
          // Support response format { user } or direct user object
          setUser(data.user || data)
        } catch (error) {
          console.error('Failed to authenticate token:', error)
          localStorage.removeItem('token')
          setUser(null)
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = async (email, password) => {
    const data = await api.login(email, password)
    // data may have { token, user } or { token }
    if (data.token) {
      localStorage.setItem('token', data.token)
    }
    const loggedInUser = data.user || data
    setUser(loggedInUser)
    return data
  }

  const register = async (name, email, password) => {
    const data = await api.register(name, email, password)
    if (data.token) {
      localStorage.setItem('token', data.token)
    }
    const newUser = data.user || data
    setUser(newUser)
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    navigate('/')
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
