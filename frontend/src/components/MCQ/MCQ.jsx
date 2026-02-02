import React, { useState } from 'react'
import Navbar from '../Common/Navbar'
import api from '../../services/api'
import './MCQ.css'

const MCQ = () => {
    // States for quiz generation
    const [topic, setTopic] = useState('')
    const [subject, setSubject] = useState('')
    const [difficulty, setDifficulty] = useState('medium')
    const [count, setCount] = useState(5)

    // Quiz states
    const [questions, setQuestions] = useState([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [selectedAnswers, setSelectedAnswers] = useState({})
    const [showResults, setShowResults] = useState(false)
    const [results, setResults] = useState(null)

    // UI states
    const [loading, setLoading] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState(null)
    const [quizStarted, setQuizStarted] = useState(false)

    const handleGenerate = async (e) => {
        e.preventDefault()
        if (!topic) return

        setLoading(true)
        setError(null)
        setQuestions([])
        setSelectedAnswers({})
        setShowResults(false)
        setResults(null)

        try {
            const response = await api.post('/mcq/generate', {
                topic,
                subject,
                difficulty,
                count
            })

            setQuestions(response.data.questions)
            setQuizStarted(true)
            setCurrentIndex(0)
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to generate MCQs')
        } finally {
            setLoading(false)
        }
    }

    const handleSelectAnswer = (questionIndex, option) => {
        if (showResults) return
        setSelectedAnswers(prev => ({
            ...prev,
            [questionIndex]: option
        }))
    }

    const handleSubmit = async () => {
        setSubmitting(true)
        try {
            const response = await api.post('/mcq/submit', {
                questions,
                answers: selectedAnswers,
                topic,
                subject: subject || 'General'
            })
            setResults(response.data)
            setShowResults(true)
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to submit answers')
        } finally {
            setSubmitting(false)
        }
    }

    const handleRetry = () => {
        setQuizStarted(false)
        setQuestions([])
        setSelectedAnswers({})
        setShowResults(false)
        setResults(null)
        setCurrentIndex(0)
    }

    const currentQuestion = questions[currentIndex]
    const answeredCount = Object.keys(selectedAnswers).length
    const allAnswered = answeredCount === questions.length

    const renderSetup = () => (
        <div className="setup-section glass-card fade-in">
            <div className="setup-header">
                <h2>🎯 MCQ Practice</h2>
                <p>Test your knowledge with AI-generated questions</p>
            </div>

            <form onSubmit={handleGenerate}>
                <div className="form-group mb-md">
                    <label className="mb-sm block">Topic *</label>
                    <input
                        type="text"
                        className="input"
                        placeholder="e.g., Binary Search Trees, Newton's Laws"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group mb-md">
                    <label className="mb-sm block">Subject (Optional)</label>
                    <input
                        type="text"
                        className="input"
                        placeholder="e.g., Data Structures, Physics"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                    />
                </div>

                <div className="form-row">
                    <div className="form-group mb-md flex-1">
                        <label className="mb-sm block">Difficulty</label>
                        <div className="difficulty-selector">
                            {['easy', 'medium', 'hard'].map(d => (
                                <button
                                    key={d}
                                    type="button"
                                    className={`difficulty-btn ${difficulty === d ? `active ${d}` : ''}`}
                                    onClick={() => setDifficulty(d)}
                                >
                                    {d === 'easy' && '🟢'}
                                    {d === 'medium' && '🟡'}
                                    {d === 'hard' && '🔴'}
                                    {' '}{d.charAt(0).toUpperCase() + d.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-group mb-md">
                        <label className="mb-sm block">Questions</label>
                        <select
                            className="input select"
                            value={count}
                            onChange={(e) => setCount(parseInt(e.target.value))}
                        >
                            {[5, 10, 15, 20].map(n => (
                                <option key={n} value={n}>{n} Questions</option>
                            ))}
                        </select>
                    </div>
                </div>

                <button
                    type="submit"
                    className="btn btn-primary w-full btn-lg"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <div className="spinner-sm"></div> Generating Questions...
                        </>
                    ) : (
                        '🚀 Start Quiz'
                    )}
                </button>
            </form>
        </div>
    )

    const renderQuiz = () => (
        <div className="quiz-section fade-in">
            {/* Progress Bar */}
            <div className="quiz-progress glass-card">
                <div className="progress-info">
                    <span>Question {currentIndex + 1} of {questions.length}</span>
                    <span>{answeredCount} answered</span>
                </div>
                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                    />
                </div>
                <div className="question-dots">
                    {questions.map((_, idx) => (
                        <button
                            key={idx}
                            className={`dot ${idx === currentIndex ? 'active' : ''} ${selectedAnswers[idx] ? 'answered' : ''}`}
                            onClick={() => setCurrentIndex(idx)}
                        />
                    ))}
                </div>
            </div>

            {/* Question Card */}
            {currentQuestion && (
                <div className="question-card glass-card">
                    <div className="question-header">
                        <span className={`difficulty-badge ${difficulty}`}>
                            {difficulty.toUpperCase()}
                        </span>
                    </div>

                    <h3 className="question-text">{currentQuestion.question}</h3>

                    <div className="options-list">
                        {Object.entries(currentQuestion.options).map(([key, value]) => {
                            const isSelected = selectedAnswers[currentIndex] === key
                            const isCorrect = showResults && key === currentQuestion.correct
                            const isWrong = showResults && isSelected && key !== currentQuestion.correct

                            return (
                                <button
                                    key={key}
                                    className={`option-btn ${isSelected ? 'selected' : ''} ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
                                    onClick={() => handleSelectAnswer(currentIndex, key)}
                                    disabled={showResults}
                                >
                                    <span className="option-key">{key}</span>
                                    <span className="option-text">{value}</span>
                                    {isCorrect && <span className="option-icon">✓</span>}
                                    {isWrong && <span className="option-icon">✗</span>}
                                </button>
                            )
                        })}
                    </div>

                    {showResults && currentQuestion.explanation && (
                        <div className="explanation-box">
                            <h4>💡 Explanation</h4>
                            <p>{currentQuestion.explanation}</p>
                        </div>
                    )}
                </div>
            )}

            {/* Navigation */}
            <div className="quiz-navigation">
                <button
                    className="btn btn-secondary"
                    onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                    disabled={currentIndex === 0}
                >
                    ← Previous
                </button>

                {currentIndex < questions.length - 1 ? (
                    <button
                        className="btn btn-primary"
                        onClick={() => setCurrentIndex(currentIndex + 1)}
                    >
                        Next →
                    </button>
                ) : !showResults ? (
                    <button
                        className="btn btn-primary"
                        onClick={handleSubmit}
                        disabled={!allAnswered || submitting}
                    >
                        {submitting ? 'Submitting...' : `Submit Quiz (${answeredCount}/${questions.length})`}
                    </button>
                ) : (
                    <button
                        className="btn btn-primary"
                        onClick={handleRetry}
                    >
                        Try Another Quiz
                    </button>
                )}
            </div>
        </div>
    )

    const renderResults = () => (
        <div className="results-summary glass-card fade-in">
            <h2>🎉 Quiz Complete!</h2>

            <div className="score-circle">
                <div className={`circle ${results.grade === 'F' ? 'fail' : 'pass'}`}>
                    <span className="percentage">{results.percentage}%</span>
                    <span className="grade">Grade: {results.grade}</span>
                </div>
            </div>

            <div className="stats-row">
                <div className="stat correct">
                    <span className="stat-value">{results.correct}</span>
                    <span className="stat-label">Correct</span>
                </div>
                <div className="stat incorrect">
                    <span className="stat-value">{results.incorrect}</span>
                    <span className="stat-label">Incorrect</span>
                </div>
                <div className="stat total">
                    <span className="stat-value">{results.total}</span>
                    <span className="stat-label">Total</span>
                </div>
            </div>

            <p className="review-hint">
                Review your answers above. Correct answers are highlighted in green.
            </p>
        </div>
    )

    return (
        <div className="mcq-page">
            <Navbar />

            <div className="container" style={{ paddingTop: '100px', paddingBottom: '50px' }}>
                {error && (
                    <div className="error-banner glass-card mb-lg">
                        ⚠️ {error}
                        <button onClick={() => setError(null)}>×</button>
                    </div>
                )}

                {!quizStarted && renderSetup()}

                {quizStarted && !showResults && renderQuiz()}

                {showResults && (
                    <>
                        {renderResults()}
                        {renderQuiz()}
                    </>
                )}
            </div>
        </div>
    )
}

export default MCQ
