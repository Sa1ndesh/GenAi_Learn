import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import Navbar from '../Common/Navbar'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import './AITutor.css'

const LEARNING_MODES = [
    { id: 'standard', name: 'Standard', icon: '📖', description: 'Balanced explanations' },
    { id: 'eli5', name: 'ELI5', icon: '👶', description: 'Explain Like I\'m 5' },
    { id: 'exam', name: 'Exam Mode', icon: '🎯', description: 'Exam-focused answers' },
    { id: 'deep', name: 'Deep Dive', icon: '🔬', description: 'Detailed analysis' },
]

const LANGUAGES = [
    { id: 'en', name: 'English', flag: '🇬🇧', speechCode: 'en-US' },
    { id: 'hi', name: 'हिंदी (Hindi)', flag: '🇮🇳', speechCode: 'hi-IN' },
    { id: 'kn', name: 'ಕನ್ನಡ (Kannada)', flag: '🇮🇳', speechCode: 'kn-IN' },
    { id: 'mr', name: 'मराठी (Marathi)', flag: '🇮🇳', speechCode: 'mr-IN' },
]

const SUGGESTED_QUESTIONS = [
    "Explain binary search trees with examples",
    "What is the difference between TCP and UDP?",
    "How does virtual memory work?",
    "Explain ACID properties in databases",
]

const AITutor = () => {
    const { user } = useAuth()
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [learningMode, setLearningMode] = useState('standard')
    const [showModeSelector, setShowModeSelector] = useState(false)
    const [language, setLanguage] = useState('en')
    const [showLangSelector, setShowLangSelector] = useState(false)

    // Voice states
    const [isListening, setIsListening] = useState(false)
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [voiceSupported, setVoiceSupported] = useState(false)
    const [autoSpeak, setAutoSpeak] = useState(false)

    const messagesEndRef = useRef(null)
    const recognitionRef = useRef(null)

    // Check for voice support on mount
    useEffect(() => {
        const speechRecognitionSupported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
        const speechSynthesisSupported = 'speechSynthesis' in window
        setVoiceSupported(speechRecognitionSupported && speechSynthesisSupported)

        // Initialize speech recognition
        if (speechRecognitionSupported) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
            recognitionRef.current = new SpeechRecognition()
            recognitionRef.current.continuous = false
            recognitionRef.current.interimResults = true

            recognitionRef.current.onresult = (event) => {
                const transcript = Array.from(event.results)
                    .map(result => result[0].transcript)
                    .join('')
                setInput(transcript)
            }

            recognitionRef.current.onend = () => {
                setIsListening(false)
            }

            recognitionRef.current.onerror = (event) => {
                console.error('Speech recognition error:', event.error)
                setIsListening(false)
            }
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort()
            }
            window.speechSynthesis.cancel()
        }
    }, [])

    // Update speech recognition language when language changes
    useEffect(() => {
        if (recognitionRef.current) {
            const langConfig = LANGUAGES.find(l => l.id === language)
            recognitionRef.current.lang = langConfig?.speechCode || 'en-US'
        }
    }, [language])

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    useEffect(() => {
        loadChatHistory()
    }, [])

    const loadChatHistory = async () => {
        try {
            const response = await api.get('/tutor/history?per_page=10')
            const history = response.data.chats.map(chat => ([
                { type: 'user', content: chat.question },
                { type: 'ai', content: chat.answer }
            ])).flat()
            setMessages(history)
        } catch (error) {
            console.error('Error loading chat history:', error)
        }
    }

    const getModePromptPrefix = () => {
        const langConfig = LANGUAGES.find(l => l.id === language)
        const langInstruction = language !== 'en'
            ? `[IMPORTANT: Respond in ${langConfig?.name.split('(')[0].trim()} language] `
            : ''

        switch (learningMode) {
            case 'eli5':
                return langInstruction + '[Explain this in very simple terms, as if explaining to a 5-year-old. Use analogies and avoid technical jargon]: '
            case 'exam':
                return langInstruction + '[Provide an exam-focused answer with key points, important formulas, and common exam questions]: '
            case 'deep':
                return langInstruction + '[Provide a comprehensive, in-depth analysis with all technical details, edge cases, and advanced concepts]: '
            default:
                return langInstruction
        }
    }

    const startListening = () => {
        if (!recognitionRef.current) return

        try {
            recognitionRef.current.start()
            setIsListening(true)
        } catch (error) {
            console.error('Failed to start listening:', error)
        }
    }

    const stopListening = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop()
        }
        setIsListening(false)
    }

    const speakText = (text) => {
        if (!window.speechSynthesis) return

        // Cancel any ongoing speech
        window.speechSynthesis.cancel()

        // Clean text for speech (remove markdown)
        const cleanText = text
            .replace(/```[\s\S]*?```/g, 'code block')
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/\*(.*?)\*/g, '$1')
            .replace(/#{1,6}\s/g, '')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/`([^`]+)`/g, '$1')

        const utterance = new SpeechSynthesisUtterance(cleanText)
        const langConfig = LANGUAGES.find(l => l.id === language)
        utterance.lang = langConfig?.speechCode || 'en-US'
        utterance.rate = 0.9
        utterance.pitch = 1

        utterance.onstart = () => setIsSpeaking(true)
        utterance.onend = () => setIsSpeaking(false)
        utterance.onerror = () => setIsSpeaking(false)

        window.speechSynthesis.speak(utterance)
    }

    const stopSpeaking = () => {
        window.speechSynthesis.cancel()
        setIsSpeaking(false)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!input.trim() || loading) return

        const userMessage = input.trim()
        const questionWithMode = getModePromptPrefix() + userMessage

        setInput('')
        setMessages(prev => [...prev, {
            type: 'user',
            content: userMessage,
            mode: learningMode,
            language: language
        }])
        setLoading(true)

        try {
            const response = await api.post('/tutor/ask', {
                question: questionWithMode,
                mode: learningMode,
                language: language
            })

            const aiResponse = response.data.answer
            setMessages(prev => [...prev, {
                type: 'ai',
                content: aiResponse,
                mode: learningMode,
                language: language
            }])

            // Auto-speak if enabled
            if (autoSpeak) {
                speakText(aiResponse)
            }
        } catch (error) {
            setMessages(prev => [...prev, {
                type: 'ai',
                content: 'Sorry, I encountered an error. Please try again.',
                isError: true
            }])
        } finally {
            setLoading(false)
        }
    }

    const handleSuggestedQuestion = (question) => {
        setInput(question)
    }

    const clearChat = () => {
        setMessages([])
        stopSpeaking()
    }

    const currentMode = LEARNING_MODES.find(m => m.id === learningMode)
    const currentLang = LANGUAGES.find(l => l.id === language)

    return (
        <div className="ai-tutor-page">
            <Navbar />

            <div className="tutor-container">
                {/* Header with Mode & Language Selectors */}
                <div className="tutor-header">
                    <div className="header-left">
                        <h1>🤖 AI Study Copilot</h1>
                        <p>Your intelligent multilingual learning companion</p>
                    </div>
                    <div className="header-controls">
                        {/* Language Selector */}
                        <div className="selector-wrapper">
                            <button
                                className="lang-toggle glass-card"
                                onClick={() => { setShowLangSelector(!showLangSelector); setShowModeSelector(false); }}
                            >
                                <span className="lang-flag">{currentLang?.flag}</span>
                                <span className="lang-name">{currentLang?.name.split('(')[0]}</span>
                                <span className="selector-arrow">▼</span>
                            </button>

                            {showLangSelector && (
                                <div className="selector-dropdown glass-card">
                                    {LANGUAGES.map(lang => (
                                        <button
                                            key={lang.id}
                                            className={`selector-option ${language === lang.id ? 'active' : ''}`}
                                            onClick={() => {
                                                setLanguage(lang.id)
                                                setShowLangSelector(false)
                                            }}
                                        >
                                            <span className="lang-flag">{lang.flag}</span>
                                            <span>{lang.name}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Mode Selector */}
                        <div className="selector-wrapper">
                            <button
                                className="mode-toggle glass-card"
                                onClick={() => { setShowModeSelector(!showModeSelector); setShowLangSelector(false); }}
                            >
                                <span className="mode-icon">{currentMode?.icon}</span>
                                <span className="mode-name">{currentMode?.name}</span>
                                <span className="selector-arrow">▼</span>
                            </button>

                            {showModeSelector && (
                                <div className="selector-dropdown glass-card">
                                    {LEARNING_MODES.map(mode => (
                                        <button
                                            key={mode.id}
                                            className={`selector-option ${learningMode === mode.id ? 'active' : ''}`}
                                            onClick={() => {
                                                setLearningMode(mode.id)
                                                setShowModeSelector(false)
                                            }}
                                        >
                                            <span className="mode-icon">{mode.icon}</span>
                                            <div className="option-info">
                                                <span className="option-name">{mode.name}</span>
                                                <span className="option-desc">{mode.description}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Voice Toggle */}
                        {voiceSupported && (
                            <button
                                className={`voice-toggle glass-card ${autoSpeak ? 'active' : ''}`}
                                onClick={() => setAutoSpeak(!autoSpeak)}
                                title={autoSpeak ? 'Auto-speak ON' : 'Auto-speak OFF'}
                            >
                                {autoSpeak ? '🔊' : '🔇'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Chat Container */}
                <div className="chat-container glass-card">
                    <div className="messages-list">
                        {messages.length === 0 && (
                            <div className="empty-state">
                                <div className="empty-icon">💬</div>
                                <h3>Start a conversation</h3>
                                <p>Ask me anything about your syllabus, concepts, or exam preparation</p>

                                {voiceSupported && (
                                    <p className="voice-hint">🎤 Use the microphone button to speak your question!</p>
                                )}

                                <div className="suggested-questions">
                                    <span className="suggested-label">Try asking:</span>
                                    {SUGGESTED_QUESTIONS.map((q, idx) => (
                                        <button
                                            key={idx}
                                            className="suggested-btn"
                                            onClick={() => handleSuggestedQuestion(q)}
                                        >
                                            {q}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {messages.map((message, index) => (
                            <div key={index} className={`message ${message.type} ${message.isError ? 'error' : ''}`}>
                                <div className="message-avatar">
                                    {message.type === 'user' ? (
                                        user?.name?.charAt(0).toUpperCase() || 'U'
                                    ) : '🤖'}
                                </div>
                                <div className="message-content">
                                    {message.mode && message.type === 'user' && (
                                        <span className="message-mode-badge">
                                            {LEARNING_MODES.find(m => m.id === message.mode)?.icon}
                                            {LEARNING_MODES.find(m => m.id === message.mode)?.name}
                                            {message.language && message.language !== 'en' && (
                                                <span className="lang-badge">
                                                    {LANGUAGES.find(l => l.id === message.language)?.flag}
                                                </span>
                                            )}
                                        </span>
                                    )}
                                    <div className="message-text">
                                        {message.type === 'ai' ? (
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                {message.content}
                                            </ReactMarkdown>
                                        ) : (
                                            message.content
                                        )}
                                    </div>
                                    {message.type === 'ai' && !message.isError && voiceSupported && (
                                        <button
                                            className="speak-btn"
                                            onClick={() => isSpeaking ? stopSpeaking() : speakText(message.content)}
                                            title={isSpeaking ? 'Stop speaking' : 'Read aloud'}
                                        >
                                            {isSpeaking ? '⏹️ Stop' : '🔊 Listen'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="message ai">
                                <div className="message-avatar">🤖</div>
                                <div className="message-content">
                                    <div className="typing-indicator">
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Form */}
                    <form onSubmit={handleSubmit} className="chat-input-form">
                        {voiceSupported && (
                            <button
                                type="button"
                                className={`mic-btn ${isListening ? 'listening' : ''}`}
                                onClick={isListening ? stopListening : startListening}
                                title={isListening ? 'Stop listening' : 'Start voice input'}
                            >
                                {isListening ? (
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                        <line x1="12" y1="19" x2="12" y2="22" />
                                    </svg>
                                ) : (
                                    <svg width="24" height="24" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M50 82V92" stroke="#4B5563" strokeWidth="6" strokeLinecap="round" />
                                        <path d="M35 92H65" stroke="#4B5563" strokeWidth="6" strokeLinecap="round" />
                                        <path d="M28 45V52C28 64.1503 37.8497 74 50 74C62.1503 74 72 64.1503 72 52V45" stroke="#4B5563" strokeWidth="6" strokeLinecap="round" />
                                        <path d="M34 26V40H66V26C66 17.1634 58.8366 10 50 10C41.1634 10 34 17.1634 34 26Z" fill="#F3F4F6" />
                                        <path d="M34 40H66V52C66 60.8366 58.8366 68 50 68C41.1634 68 34 60.8366 34 52V40Z" fill="#3B82F6" />
                                        <path d="M50 10V68C58.8366 68 66 60.8366 66 52V26C66 17.1634 58.8366 10 50 10Z" fill="black" fillOpacity="0.05" />
                                    </svg>
                                )}
                            </button>
                        )}
                        <div className="input-wrapper">
                            <input
                                type="text"
                                className="input chat-input"
                                placeholder={isListening ? 'Listening...' : `Ask a question (${currentMode?.name} • ${currentLang?.name.split('(')[0]})...`}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                disabled={loading}
                            />
                            {messages.length > 0 && (
                                <button
                                    type="button"
                                    className="clear-btn"
                                    onClick={clearChat}
                                    title="Clear chat"
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M3 6h18" />
                                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                        <line x1="10" y1="11" x2="10" y2="17" />
                                        <line x1="14" y1="11" x2="14" y2="17" />
                                    </svg>
                                </button>
                            )}
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary send-btn"
                            disabled={loading || !input.trim()}
                        >
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M18 2L9 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M18 2L12 18L9 11L2 8L18 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    </form>
                </div>

                {/* Mode Info Bar */}
                <div className="mode-info-bar">
                    <span className="mode-indicator">
                        {currentLang?.flag} {currentMode?.icon} <strong>{currentMode?.name}</strong> in <strong>{currentLang?.name.split('(')[0]}</strong>
                        {autoSpeak && <span className="auto-speak-badge">🔊 Auto-speak ON</span>}
                    </span>
                </div>
            </div>
        </div>
    )
}

export default AITutor
