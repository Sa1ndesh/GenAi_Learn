import React, { createContext, useState, useContext, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext()

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [token, setToken] = useState(localStorage.getItem('token'))

    useEffect(() => {
        const initAuth = async () => {
            const storedToken = localStorage.getItem('token')
            if (storedToken) {
                try {
                    api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`
                    const response = await api.get('/auth/profile')
                    setUser(response.data.user)
                    setToken(storedToken)
                } catch (error) {
                    console.error('Auth initialization error:', error)
                    localStorage.removeItem('token')
                    delete api.defaults.headers.common['Authorization']
                }
            }
            setLoading(false)
        }

        initAuth()
    }, [])

    const login = async (email, password) => {
        try {
            const response = await api.post('/auth/login', { email, password })
            const { access_token, user: userData } = response.data

            localStorage.setItem('token', access_token)
            api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`

            setToken(access_token)
            setUser(userData)

            return { success: true }
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || 'Login failed'
            }
        }
    }

    const register = async (userData) => {
        try {
            const response = await api.post('/auth/register', userData)
            const { access_token, user: newUser } = response.data

            localStorage.setItem('token', access_token)
            api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`

            setToken(access_token)
            setUser(newUser)

            return { success: true }
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || 'Registration failed'
            }
        }
    }

    const logout = () => {
        localStorage.removeItem('token')
        delete api.defaults.headers.common['Authorization']
        setToken(null)
        setUser(null)
    }

    const updateProfile = async (updates) => {
        try {
            const response = await api.put('/auth/profile', updates)
            setUser(response.data.user)
            return { success: true }
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || 'Update failed'
            }
        }
    }

    const value = {
        user,
        token,
        loading,
        login,
        register,
        logout,
        updateProfile
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
