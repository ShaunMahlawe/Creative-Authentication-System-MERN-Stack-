import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { AuthContext } from './authContextInstance'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const setAuthToken = useCallback((token) => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      localStorage.setItem('emojiauth_token', token)
    } else {
      delete axios.defaults.headers.common['Authorization']
      localStorage.removeItem('emojiauth_token')
    }
  }, [])

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('emojiauth_token')
      if (token) {
        setAuthToken(token)
        try {
          const { data } = await axios.get(`${API_URL}/auth/me`)
          setUser(data.user)
        } catch {
          setAuthToken(null)
          setUser(null)
        }
      }
      setLoading(false)
    }
    loadUser()
  }, [setAuthToken])

  const register = async (username, email, emojiSequence, displayName, avatarColor) => {
    const { data } = await axios.post(`${API_URL}/auth/register`, {
      username,
      email,
      emojiSequence,
      displayName,
      avatarColor,
    })
    setAuthToken(data.token)
    setUser(data.user)
    return data
  }

  const login = async (username, emojiSequence) => {
    const { data } = await axios.post(`${API_URL}/auth/login`, {
      username,
      emojiSequence,
    })
    setAuthToken(data.token)
    setUser(data.user)
    return data
  }

  const logout = () => {
    setAuthToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
