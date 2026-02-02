import React, { useState } from 'react'
import Navbar from '../Common/Navbar'
import api from '../../services/api'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import './Notes.css'

const Notes = () => {
    const [topic, setTopic] = useState('')
    const [subject, setSubject] = useState('')
    const [type, setType] = useState('detailed')
    const [generatedNotes, setGeneratedNotes] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const handleGenerate = async (e) => {
        e.preventDefault()
        if (!topic) return

        setLoading(true)
        setError(null)
        setGeneratedNotes(null)

        try {
            const response = await api.post('/notes/generate', {
                topic,
                subject,
                type
            })

            setGeneratedNotes(response.data)
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to generate notes')
        } finally {
            setLoading(false)
        }
    }

    const renderContent = () => {
        if (!generatedNotes) return null

        if (generatedNotes.type === 'flashcards') {
            let flashcards = []
            try {
                // More robust JSON extraction for flashcards
                let content = generatedNotes.notes.trim();

                // Try to find JSON block in markdown
                const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
                if (jsonMatch) {
                    content = jsonMatch[1].trim();
                } else if (content.includes('[')) {
                    // Fallback: try to find start of array
                    const firstBracket = content.indexOf('[');
                    const lastBracket = content.lastIndexOf(']');
                    if (firstBracket !== -1 && lastBracket !== -1) {
                        content = content.substring(firstBracket, lastBracket + 1);
                    }
                }

                flashcards = JSON.parse(content)
            } catch (e) {
                console.error('Failed to parse flashcards', e)
                return <div className="error-message">Error parsing flashcards format</div>
            }

            return (
                <div className="flashcards-grid">
                    {flashcards.map((card, index) => (
                        <div key={index} className="flashcard glass-card">
                            <div className="flashcard-front">
                                <h4>Question {index + 1}</h4>
                                <p>{card.front}</p>
                            </div>
                            <div className="flashcard-divider"></div>
                            <div className="flashcard-back">
                                <h4>Answer</h4>
                                <p>{card.back}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )
        }

        return (
            <div className="notes-content glass-card fade-in">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {generatedNotes.notes}
                </ReactMarkdown>
            </div>
        )
    }

    return (
        <div className="notes-page">
            <Navbar />

            <div className="container" style={{ paddingTop: '100px', paddingBottom: '50px' }}>
                <div className="header-section text-center mb-xl">
                    <h1 className="gradient-text">AI Notes Generator</h1>
                    <p>Generate comprehensive study notes, summaries, or flashcards instantly.</p>
                </div>

                <div className="content-grid">
                    {/* Input Section */}
                    <div className="input-section glass-card">
                        <form onSubmit={handleGenerate}>
                            <div className="form-group mb-md">
                                <label className="mb-sm block">Topic</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="e.g., Thermodynamics Laws, Data Structures"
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
                                    placeholder="e.g., Physics, Computer Science"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                />
                            </div>

                            <div className="form-group mb-lg">
                                <label className="mb-sm block">Type</label>
                                <div className="type-selector">
                                    <button
                                        type="button"
                                        className={`type-btn ${type === 'detailed' ? 'active' : ''}`}
                                        onClick={() => setType('detailed')}
                                    >
                                        📝 Detailed Notes
                                    </button>
                                    <button
                                        type="button"
                                        className={`type-btn ${type === 'summary' ? 'active' : ''}`}
                                        onClick={() => setType('summary')}
                                    >
                                        ⚡ Summary
                                    </button>
                                    <button
                                        type="button"
                                        className={`type-btn ${type === 'flashcards' ? 'active' : ''}`}
                                        onClick={() => setType('flashcards')}
                                    >
                                        🎴 Flashcards
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-full"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <div className="spinner-sm"></div> Generating...
                                    </>
                                ) : (
                                    'Generate Notes'
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Results Section */}
                    <div className="results-section">
                        {error && (
                            <div className="glass-card badge-error mb-md">
                                {error}
                            </div>
                        )}

                        {renderContent()}

                        {!generatedNotes && !loading && !error && (
                            <div className="empty-state glass-card text-center">
                                <h3>Ready to Study?</h3>
                                <p>Enter a topic above to generate custom study materials based on your syllabus.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Notes
