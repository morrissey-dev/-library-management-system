
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

const API_URL = import.meta.env.VITE_API_URL
const TOKEN_KEY = 'access_token'
const USER_KEY = 'user'

const initialState = {
  user: (() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY)) || null
    } catch {
      return null
    }
  })(),
  token: localStorage.getItem(TOKEN_KEY) || '',
  loading: true,
}

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        loading: false,
      }

    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
      }

    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      }

    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: '',
        loading: false,
      }

    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  const { user, token, loading } = state

  useEffect(() => {
    let cancelled = false

    async function verifySession() {
      if (!token) {
        dispatch({ type: 'SET_LOADING', payload: false })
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

        if (!cancelled) {
          const verifiedUser = {
            ...user,
            ...response.data,
          }

          localStorage.setItem(
            USER_KEY,
            JSON.stringify(verifiedUser),
          )

          dispatch({
            type: 'UPDATE_USER',
            payload: verifiedUser,
          })
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY)
          localStorage.removeItem(USER_KEY)
          dispatch({ type: 'LOGOUT' })
        }
      } finally {
        if (!cancelled) {
          dispatch({ type: 'SET_LOADING', payload: false })
        }
      }
    }

    verifySession()

    return () => {
      cancelled = true
    }
  }, [token])

  async function login(email, password) {
    const response = await axios.post(
      `${API_URL}/auth/login`,
      { email, password },
    )

    const { access_token, user: loggedInUser } = response.data

    localStorage.setItem(TOKEN_KEY, access_token)
    localStorage.setItem(USER_KEY, JSON.stringify(loggedInUser))

    dispatch({
      type: 'LOGIN',
      payload: {
        user: loggedInUser,
        token: access_token,
      },
    })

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
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)

    dispatch({ type: 'LOGOUT' })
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
