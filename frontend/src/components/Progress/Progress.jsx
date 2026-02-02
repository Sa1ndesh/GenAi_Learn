import React, { useState, useEffect } from 'react'
import Navbar from '../Common/Navbar'
import api from '../../services/api'
import './Progress.css'

const Progress = () => {
    const [dashboardData, setDashboardData] = useState(null)
    const [recommendations, setRecommendations] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            setLoading(true)
            const [dashRes, recRes] = await Promise.all([
                api.get('/progress/dashboard'),
                api.get('/progress/recommendations')
            ])
            setDashboardData(dashRes.data)
            setRecommendations(recRes.data)
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load progress data')
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="progress-page">
                <Navbar />
                <div className="container loading-state">
                    <div className="spinner"></div>
                    <p>Loading your progress...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="progress-page">
                <Navbar />
                <div className="container error-state">
                    <p>⚠️ {error}</p>
                    <button className="btn btn-primary" onClick={fetchData}>Retry</button>
                </div>
            </div>
        )
    }

    const { statistics, subjects_progress, weekly_activity, recent_activity, user } = dashboardData || {}
    const { recommendations: recs, focus_areas, suggested_topics } = recommendations || {}

    const maxActivity = Math.max(...(weekly_activity?.map(d => d.questions) || [1]), 1)

    return (
        <div className="progress-page">
            <Navbar />

            <div className="container" style={{ paddingTop: '100px', paddingBottom: '50px' }}>
                {/* Header */}
                <div className="progress-header fade-in">
                    <div className="header-content">
                        <h1 className="gradient-text">Learning Analytics</h1>
                        <p>Track your progress and discover insights</p>
                    </div>
                    {user && (
                        <div className="user-badge glass-card">
                            <span className="user-name">{user.name}</span>
                            <span className="user-info">{user.branch} • Sem {user.semester}</span>
                        </div>
                    )}
                </div>

                {/* Stats Cards */}
                <div className="stats-grid fade-in">
                    <div className="stat-card glass-card">
                        <div className="stat-icon purple">💬</div>
                        <div className="stat-content">
                            <span className="stat-value">{statistics?.total_questions || 0}</span>
                            <span className="stat-label">Total Questions</span>
                        </div>
                    </div>
                    <div className="stat-card glass-card">
                        <div className="stat-icon pink">📅</div>
                        <div className="stat-content">
                            <span className="stat-value">{statistics?.weekly_questions || 0}</span>
                            <span className="stat-label">This Week</span>
                        </div>
                    </div>
                    <div className="stat-card glass-card">
                        <div className="stat-icon orange">🔥</div>
                        <div className="stat-content">
                            <span className="stat-value">{statistics?.streak_days || 0}</span>
                            <span className="stat-label">Day Streak</span>
                        </div>
                    </div>
                    <div className="stat-card glass-card">
                        <div className="stat-icon green">📚</div>
                        <div className="stat-content">
                            <span className="stat-value">{statistics?.subjects_studied || 0}</span>
                            <span className="stat-label">Subjects</span>
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="main-grid">
                    {/* Left Column */}
                    <div className="left-column">
                        {/* Weekly Activity Chart */}
                        <div className="chart-card glass-card fade-in">
                            <h3>📊 Weekly Activity</h3>
                            <div className="activity-chart">
                                {weekly_activity?.map((day, idx) => (
                                    <div key={idx} className="chart-bar-wrapper">
                                        <div
                                            className="chart-bar"
                                            style={{
                                                height: `${(day.questions / maxActivity) * 100}%`,
                                                minHeight: day.questions > 0 ? '20px' : '4px'
                                            }}
                                        >
                                            {day.questions > 0 && <span className="bar-value">{day.questions}</span>}
                                        </div>
                                        <span className="bar-label">{day.day}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Subject Progress */}
                        <div className="subjects-card glass-card fade-in">
                            <h3>📖 Subject Progress</h3>
                            <div className="subjects-list">
                                {subjects_progress?.map((subject, idx) => (
                                    <div key={idx} className="subject-item">
                                        <div className="subject-header">
                                            <span className="subject-name">{subject.name}</span>
                                            <span className="subject-percent">{subject.progress}%</span>
                                        </div>
                                        <div className="subject-bar">
                                            <div
                                                className="subject-fill"
                                                style={{
                                                    width: `${subject.progress}%`,
                                                    background: subject.color
                                                }}
                                            />
                                        </div>
                                        <span className="topics-count">{subject.topics_covered} topics covered</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="right-column">
                        {/* Recommendations */}
                        <div className="recommendations-card glass-card fade-in">
                            <h3>💡 Recommendations</h3>
                            <div className="recommendations-list">
                                {recs?.map((rec, idx) => (
                                    <div key={idx} className="recommendation-item">
                                        <span className="rec-icon">{rec.icon}</span>
                                        <div className="rec-content">
                                            <h4>{rec.title}</h4>
                                            <p>{rec.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Focus Areas */}
                        {focus_areas?.length > 0 && (
                            <div className="focus-card glass-card fade-in">
                                <h3>🎯 Focus Areas</h3>
                                <p className="focus-subtitle">Topics that need more attention</p>
                                <div className="focus-tags">
                                    {focus_areas.map((area, idx) => (
                                        <span key={idx} className="focus-tag">
                                            {typeof area === 'object' ? area.name || area.title || JSON.stringify(area) : area}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Recent Activity */}
                        <div className="activity-card glass-card fade-in">
                            <h3>🕐 Recent Activity</h3>
                            {recent_activity?.length > 0 ? (
                                <div className="activity-list">
                                    {recent_activity.slice(0, 5).map((item, idx) => (
                                        <div key={idx} className="activity-item">
                                            <span className="activity-icon">❓</span>
                                            <div className="activity-content">
                                                <p className="activity-text">{item.question}</p>
                                                <span className="activity-time">
                                                    {new Date(item.timestamp).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-activity">
                                    <p>No recent activity. Start learning!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Suggested Topics */}
                {suggested_topics?.length > 0 && (
                    <div className="suggested-section glass-card fade-in">
                        <h3>📚 Suggested Topics to Explore</h3>
                        <div className="suggested-grid">
                            {suggested_topics.map((topic, idx) => (
                                <div key={idx} className="suggested-card">
                                    <span className="suggested-icon">🔍</span>
                                    <span className="suggested-text">
                                        {typeof topic === 'object' ? topic.name || topic.title || JSON.stringify(topic) : topic}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Progress
