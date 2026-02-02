import React from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './Navbar.css'

const Navbar = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const isActive = (path) => location.pathname === path

    return (
        <nav className="navbar">
            <div className="container">
                <div className="navbar-content">
                    <Link to="/dashboard" className="navbar-logo gradient-text">
                        🎓 GenAI Learn
                    </Link>

                    <div className="navbar-links">
                        <Link
                            to="/dashboard"
                            className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                        >
                            Dashboard
                        </Link>
                        <Link
                            to="/tutor"
                            className={`nav-link ${isActive('/tutor') ? 'active' : ''}`}
                        >
                            AI Tutor
                        </Link>
                        <Link
                            to="/notes"
                            className={`nav-link ${isActive('/notes') ? 'active' : ''}`}
                        >
                            Notes
                        </Link>
                        <Link
                            to="/mcq"
                            className={`nav-link ${isActive('/mcq') ? 'active' : ''}`}
                        >
                            MCQ Practice
                        </Link>
                        <Link
                            to="/progress"
                            className={`nav-link ${isActive('/progress') ? 'active' : ''}`}
                        >
                            Progress
                        </Link>
                    </div>

                    <div className="navbar-actions">
                        <div className="user-menu">
                            <div className="user-avatar">
                                {user?.full_name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="user-dropdown">
                                <div className="dropdown-header">
                                    <div className="dropdown-name">{user?.full_name}</div>
                                    <div className="dropdown-email">{user?.email}</div>
                                </div>
                                <div className="dropdown-divider"></div>
                                <button onClick={handleLogout} className="dropdown-item">
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                        <path d="M6 14H3.33333C2.97971 14 2.64057 13.8595 2.39052 13.6095C2.14048 13.3594 2 13.0203 2 12.6667V3.33333C2 2.97971 2.14048 2.64057 2.39052 2.39052C2.64057 2.14048 2.97971 2 3.33333 2H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M10.6667 11.3333L14 8L10.6667 4.66667" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    )
}

export default Navbar
