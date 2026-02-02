import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import Navbar from '../Common/Navbar'
import './Dashboard.css'

const Dashboard = () => {
    const { user } = useAuth()
    const [dashboardData, setDashboardData] = useState(null)
    const [recommendations, setRecommendations] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDashboardData()
        fetchRecommendations()
    }, [])

    const fetchDashboardData = async () => {
        try {
            const response = await api.get('/progress/dashboard')
            setDashboardData(response.data)
        } catch (error) {
            console.error('Error fetching dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchRecommendations = async () => {
        try {
            const response = await api.get('/progress/recommendations')
            setRecommendations(response.data.recommendations || [])
        } catch (error) {
            console.error('Error fetching recommendations:', error)
        }
    }

    const stats = dashboardData?.statistics || {
        total_topics_practiced: 0,
        average_score: 0,
        subjects_count: 0
    }

    if (loading && !dashboardData) {
        return (
            <div className="dashboard-page">
                <Navbar />
                <div className="container" style={{ paddingTop: '100px', textAlign: 'center' }}>
                    <div className="spinner"></div>
                    <p style={{ marginTop: '20px', color: 'var(--gray-400)' }}>Loading your dashboard...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="dashboard-page">
            <Navbar />

            <div className="container dashboard-container">
                {/* Welcome Section */}
                <div className="welcome-section fade-in">
                    <h1>Welcome back, {user?.full_name?.split(' ')[0]}! 👋</h1>
                    <p>Ready to continue your learning journey?</p>
                </div>

                {/* Quick Stats */}
                <div className="stats-grid fade-in">
                    <div className="stat-card glass-card">
                        <div className="stat-icon">📚</div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.total_topics_practiced}</div>
                            <div className="stat-label">Topics Practiced</div>
                        </div>
                    </div>

                    <div className="stat-card glass-card">
                        <div className="stat-icon">📊</div>
                        <div className="stat-content">
                            <div className="stat-value">{Math.round(stats.average_score)}%</div>
                            <div className="stat-label">Average Score</div>
                        </div>
                    </div>

                    <div className="stat-card glass-card">
                        <div className="stat-icon">🎯</div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.subjects_count}</div>
                            <div className="stat-label">Active Subjects</div>
                        </div>
                    </div>

                    <div className="stat-card glass-card">
                        <div className="stat-icon">🔥</div>
                        <div className="stat-content">
                            <div className="stat-value">{stats.streak_days || 0}</div>
                            <div className="stat-label">Day Streak</div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="quick-actions fade-in">
                    <h2>Quick Actions</h2>
                    <div className="actions-grid">
                        <Link to="/tutor" className="action-card glass-card">
                            <div className="action-icon">🤖</div>
                            <h3>AI Tutor</h3>
                            <p>Ask questions and get instant answers</p>
                            <div className="action-arrow">→</div>
                        </Link>

                        <Link to="/notes" className="action-card glass-card">
                            <div className="action-icon">📝</div>
                            <h3>Generate Notes</h3>
                            <p>Create exam-focused summaries</p>
                            <div className="action-arrow">→</div>
                        </Link>

                        <Link to="/mcq" className="action-card glass-card">
                            <div className="action-icon">🎯</div>
                            <h3>Practice MCQs</h3>
                            <p>Test your knowledge</p>
                            <div className="action-arrow">→</div>
                        </Link>

                        <Link to="/syllabus" className="action-card glass-card">
                            <div className="action-icon">📚</div>
                            <h3>Upload Syllabus</h3>
                            <p>Add your course materials</p>
                            <div className="action-arrow">→</div>
                        </Link>
                    </div>
                </div>

                {/* Recommendations */}
                {recommendations.length > 0 && (
                    <div className="recommendations-section fade-in">
                        <h2>Personalized Recommendations</h2>
                        <div className="recommendations-card glass-card">
                            <div className="recommendations-icon">💡</div>
                            <ul className="recommendations-list">
                                {recommendations.map((rec, index) => (
                                    <li key={index}>
                                        {typeof rec === 'object' ? (
                                            <span>
                                                <strong>{rec.icon} {rec.title}:</strong> {rec.description}
                                            </span>
                                        ) : rec}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}

                {/* Recent Activity */}
                {dashboardData?.recent_activity && dashboardData.recent_activity.length > 0 && (
                    <div className="recent-activity fade-in">
                        <h2>Recent Activity</h2>
                        <div className="activity-list">
                            {dashboardData.recent_activity.map((activity) => (
                                <div key={activity.id} className="activity-item glass-card">
                                    <div className="activity-subject">{activity.subject}</div>
                                    <div className="activity-topic">{activity.topic}</div>
                                    <div className="activity-score">
                                        <span className={`score-badge ${(activity.proficiency_score || 0) >= 70 ? 'good' : (activity.proficiency_score || 0) >= 50 ? 'average' : 'poor'}`}>
                                            {Math.round(activity.proficiency_score || 0)}%
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Dashboard
