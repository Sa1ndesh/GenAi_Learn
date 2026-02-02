import React from 'react'
import { Link } from 'react-router-dom'
import './LandingPage.css'

const LandingPage = () => {
    return (
        <div className="landing-page">
            {/* Hero Section */}
            <section className="hero">
                <nav className="navbar">
                    <div className="container flex justify-between items-center">
                        <div className="logo">
                            <span className="gradient-text">🎓 GenAI Learn</span>
                        </div>
                        <div className="nav-links flex gap-lg items-center">
                            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
                        </div>
                    </div>
                </nav>

                <div className="container hero-content">
                    <div className="hero-text fade-in">
                        <h1 className="hero-title">
                            Your Personal AI Tutor for
                            <span className="gradient-text"> Engineering Excellence</span>
                        </h1>
                        <p className="hero-subtitle">
                            Personalized, syllabus-aware, multilingual learning assistant powered by
                            Generative AI. Get instant answers, generate notes, practice MCQs, and ace your exams.
                        </p>
                        <div className="hero-cta flex gap-md">
                            <Link to="/register" className="btn btn-primary btn-lg">
                                Start Learning Free
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                    <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </Link>
                            <a href="#features" className="btn btn-outline btn-lg">
                                Explore Features
                            </a>
                        </div>
                        <div className="hero-stats flex gap-lg mt-lg">
                            <div className="stat">
                                <div className="stat-number gradient-text">10K+</div>
                                <div className="stat-label">Students</div>
                            </div>
                            <div className="stat">
                                <div className="stat-number gradient-text">50+</div>
                                <div className="stat-label">Universities</div>
                            </div>
                            <div className="stat">
                                <div className="stat-number gradient-text">95%</div>
                                <div className="stat-label">Success Rate</div>
                            </div>
                        </div>
                    </div>
                    <div className="hero-visual fade-in">
                        <div className="floating-card glass-card">
                            <div className="card-icon">🤖</div>
                            <div className="card-title">AI-Powered Tutor</div>
                            <div className="card-desc">Get instant, context-aware answers</div>
                        </div>
                        <div className="floating-card glass-card" style={{ animationDelay: '0.2s' }}>
                            <div className="card-icon">📚</div>
                            <div className="card-title">Smart Notes</div>
                            <div className="card-desc">Generate exam-focused summaries</div>
                        </div>
                        <div className="floating-card glass-card" style={{ animationDelay: '0.4s' }}>
                            <div className="card-icon">🎯</div>
                            <div className="card-title">MCQ Practice</div>
                            <div className="card-desc">Test your knowledge effectively</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="features">
                <div className="container">
                    <div className="section-header text-center">
                        <h2>Powerful Features for Smarter Learning</h2>
                        <p>Everything you need to excel in your engineering studies</p>
                    </div>
                    <div className="features-grid">
                        <div className="feature-card glass-card">
                            <div className="feature-icon">🤖</div>
                            <h3>AI Tutor</h3>
                            <p>Chat with an intelligent AI tutor that understands your syllabus and provides exam-focused explanations.</p>
                            <ul className="feature-list">
                                <li>✓ Context-aware responses</li>
                                <li>✓ Syllabus-aligned answers</li>
                                <li>✓ Code explanations</li>
                                <li>✓ 24/7 availability</li>
                            </ul>
                        </div>

                        <div className="feature-card glass-card">
                            <div className="feature-icon">📝</div>
                            <h3>Smart Notes Generator</h3>
                            <p>Upload lecture PDFs and get concise, exam-ready notes with key concepts highlighted.</p>
                            <ul className="feature-list">
                                <li>✓ PDF to notes conversion</li>
                                <li>✓ Key concept extraction</li>
                                <li>✓ Formula highlighting</li>
                                <li>✓ Quick revision format</li>
                            </ul>
                        </div>

                        <div className="feature-card glass-card">
                            <div className="feature-icon">🎯</div>
                            <h3>MCQ Practice</h3>
                            <p>Auto-generated MCQs from your syllabus with instant feedback and detailed explanations.</p>
                            <ul className="feature-list">
                                <li>✓ Adaptive difficulty</li>
                                <li>✓ Performance tracking</li>
                                <li>✓ Detailed explanations</li>
                                <li>✓ Progress analytics</li>
                            </ul>
                        </div>

                        <div className="feature-card glass-card">
                            <div className="feature-icon">🌍</div>
                            <h3>Multilingual Support</h3>
                            <p>Learn in your preferred language - English, Hindi, Kannada, or Marathi.</p>
                            <ul className="feature-list">
                                <li>✓ 4 languages supported</li>
                                <li>✓ Real-time translation</li>
                                <li>✓ Native language learning</li>
                                <li>✓ Better comprehension</li>
                            </ul>
                        </div>

                        <div className="feature-card glass-card">
                            <div className="feature-icon">📊</div>
                            <h3>Progress Tracking</h3>
                            <p>Monitor your learning journey with detailed analytics and personalized recommendations.</p>
                            <ul className="feature-list">
                                <li>✓ Performance dashboard</li>
                                <li>✓ Topic-wise analysis</li>
                                <li>✓ Study recommendations</li>
                                <li>✓ Goal tracking</li>
                            </ul>
                        </div>

                        <div className="feature-card glass-card">
                            <div className="feature-icon">🎓</div>
                            <h3>Personalized Learning</h3>
                            <p>Adaptive learning paths tailored to your pace, level, and university syllabus.</p>
                            <ul className="feature-list">
                                <li>✓ Custom study plans</li>
                                <li>✓ Adaptive difficulty</li>
                                <li>✓ University-specific</li>
                                <li>✓ Exam-oriented</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-card glass-card text-center">
                        <h2>Ready to Transform Your Learning?</h2>
                        <p>Join thousands of engineering students who are already learning smarter with AI</p>
                        <Link to="/register" className="btn btn-primary btn-lg mt-lg">
                            Get Started for Free
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <div className="container text-center">
                    <p>&copy; 2026 GenAI Learning Assistant. Built with ❤️ for engineering students.</p>
                </div>
            </footer>
        </div>
    )
}

export default LandingPage
