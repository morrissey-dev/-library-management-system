import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

const API_URL = import.meta.env.VITE_API_URL

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('library_user')) || null
    } catch {
      return null
    }
  })

  const [token, setToken] = useState(
    () => localStorage.getItem('library_token') || '',
  )

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function verifySession() {
      if (!token) {
        setUser(null)
        setLoading(false)
        return
      }

      try {
        const response = await axios.get(
          `${API_URL}/auth/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        )

        setUser((previous) => ({
          ...previous,
          ...response.data,
        }))
      } catch {
        localStorage.removeItem('library_token')
        localStorage.removeItem('library_user')
        setToken('')
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    verifySession()
  }, [token])

  async function login(email, password) {
    const response = await axios.post(
      `${API_URL}/auth/login`,
      { email, password },
    )

    const { access_token, user: loggedInUser } = response.data

    localStorage.setItem('library_token', access_token)
    localStorage.setItem('library_user', JSON.stringify(loggedInUser))

    setUser(loggedInUser)
    setToken(access_token)

    return loggedInUser
  }

  async function register(name, email, password) {
    const response = await axios.post(
      `${API_URL}/auth/register`,
      { name, email, password },
    )

    return response.data
  }

  function logout() {
    localStorage.removeItem('library_token')
    localStorage.removeItem('library_user')
    setToken('')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user && token),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
