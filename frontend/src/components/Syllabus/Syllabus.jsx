import React, { useState, useEffect, useRef } from 'react'
import Navbar from '../Common/Navbar'
import api from '../../services/api'
import './Syllabus.css'

const Syllabus = () => {
    const [documents, setDocuments] = useState([])
    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)
    const [dragActive, setDragActive] = useState(false)

    // Upload form state
    const [selectedFile, setSelectedFile] = useState(null)
    const [subject, setSubject] = useState('')
    const [description, setDescription] = useState('')

    const fileInputRef = useRef(null)

    useEffect(() => {
        fetchDocuments()
    }, [])

    const fetchDocuments = async () => {
        try {
            setLoading(true)
            const response = await api.get('/syllabus/list')
            setDocuments(response.data.documents || [])
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load documents')
        } finally {
            setLoading(false)
        }
    }

    const handleDrag = (e) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true)
        } else if (e.type === 'dragleave') {
            setDragActive(false)
        }
    }

    const handleDrop = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0])
        }
    }

    const handleFileSelect = (file) => {
        if (file.type !== 'application/pdf') {
            setError('Only PDF files are allowed')
            return
        }
        setSelectedFile(file)
        setError(null)
    }

    const handleFileInputChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFileSelect(e.target.files[0])
        }
    }

    const handleUpload = async (e) => {
        e.preventDefault()
        if (!selectedFile) {
            setError('Please select a file')
            return
        }

        setUploading(true)
        setError(null)
        setSuccess(null)

        const formData = new FormData()
        formData.append('file', selectedFile)
        formData.append('subject', subject || 'General')
        formData.append('description', description)

        try {
            const response = await api.post('/syllabus/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })

            setSuccess(`Successfully uploaded! Created ${response.data.chunks_created} searchable chunks.`)
            setSelectedFile(null)
            setSubject('')
            setDescription('')
            fetchDocuments()
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to upload file')
        } finally {
            setUploading(false)
        }
    }

    const handleDelete = async (filename) => {
        if (!window.confirm('Are you sure you want to delete this document?')) return

        try {
            await api.delete(`/syllabus/delete/${filename}`)
            setSuccess('Document deleted successfully')
            fetchDocuments()
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to delete document')
        }
    }

    const formatDate = (dateStr) => {
        if (!dateStr || dateStr === 'Unknown') return 'Unknown'
        return new Date(dateStr).toLocaleDateString()
    }

    return (
        <div className="syllabus-page">
            <Navbar />

            <div className="container" style={{ paddingTop: '100px', paddingBottom: '50px' }}>
                {/* Header */}
                <div className="syllabus-header text-center fade-in">
                    <h1 className="gradient-text">📚 Syllabus Management</h1>
                    <p>Upload your course materials for AI-powered learning</p>
                </div>

                {/* Alerts */}
                {error && (
                    <div className="alert alert-error">
                        <span>⚠️ {error}</span>
                        <button onClick={() => setError(null)}>×</button>
                    </div>
                )}
                {success && (
                    <div className="alert alert-success">
                        <span>✓ {success}</span>
                        <button onClick={() => setSuccess(null)}>×</button>
                    </div>
                )}

                {/* Upload Section */}
                <div className="upload-section glass-card fade-in">
                    <h2>Upload New Document</h2>

                    <form onSubmit={handleUpload}>
                        {/* Drop Zone */}
                        <div
                            className={`drop-zone ${dragActive ? 'active' : ''} ${selectedFile ? 'has-file' : ''}`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf"
                                onChange={handleFileInputChange}
                                style={{ display: 'none' }}
                            />

                            {selectedFile ? (
                                <div className="selected-file">
                                    <span className="file-icon">📄</span>
                                    <div className="file-info">
                                        <span className="file-name">{selectedFile.name}</span>
                                        <span className="file-size">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                                    </div>
                                    <button
                                        type="button"
                                        className="remove-file"
                                        onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                                    >
                                        ×
                                    </button>
                                </div>
                            ) : (
                                <div className="drop-content">
                                    <span className="drop-icon">📁</span>
                                    <p>Drag & drop your PDF here</p>
                                    <span className="drop-or">or</span>
                                    <span className="browse-btn">Browse Files</span>
                                </div>
                            )}
                        </div>

                        {/* Metadata Fields */}
                        <div className="form-row">
                            <div className="form-group flex-1">
                                <label>Subject</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="e.g., Data Structures, Physics"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                />
                            </div>
                            <div className="form-group flex-1">
                                <label>Description (Optional)</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="Brief description of the document"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full"
                            disabled={!selectedFile || uploading}
                        >
                            {uploading ? (
                                <>
                                    <div className="spinner-sm"></div> Processing & Indexing...
                                </>
                            ) : (
                                '📤 Upload & Index'
                            )}
                        </button>
                    </form>
                </div>

                {/* Documents List */}
                <div className="documents-section fade-in">
                    <h2>Uploaded Documents</h2>

                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Loading documents...</p>
                        </div>
                    ) : documents.length === 0 ? (
                        <div className="empty-state glass-card">
                            <span className="empty-icon">📭</span>
                            <h3>No Documents Yet</h3>
                            <p>Upload your first syllabus to get started with AI-powered learning!</p>
                        </div>
                    ) : (
                        <div className="documents-grid">
                            {documents.map((doc, idx) => (
                                <div key={idx} className="document-card glass-card">
                                    <div className="doc-icon">📄</div>
                                    <div className="doc-info">
                                        <h4 className="doc-name" title={doc.filename}>
                                            {doc.filename.length > 30
                                                ? doc.filename.substring(0, 30) + '...'
                                                : doc.filename}
                                        </h4>
                                        <div className="doc-meta">
                                            <span className="doc-subject">{doc.subject}</span>
                                            <span className="doc-chunks">{doc.chunks} chunks</span>
                                        </div>
                                        <span className="doc-date">Uploaded: {formatDate(doc.uploaded_at)}</span>
                                    </div>
                                    <button
                                        className="delete-btn"
                                        onClick={() => handleDelete(doc.filename)}
                                        title="Delete document"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Info Section */}
                <div className="info-section glass-card fade-in">
                    <h3>💡 How It Works</h3>
                    <div className="info-grid">
                        <div className="info-item">
                            <span className="info-icon">1️⃣</span>
                            <h4>Upload PDF</h4>
                            <p>Upload your course syllabus, notes, or study materials in PDF format.</p>
                        </div>
                        <div className="info-item">
                            <span className="info-icon">2️⃣</span>
                            <h4>AI Processing</h4>
                            <p>Our AI extracts text and creates searchable chunks for efficient retrieval.</p>
                        </div>
                        <div className="info-item">
                            <span className="info-icon">3️⃣</span>
                            <h4>Smart Learning</h4>
                            <p>Ask questions and get answers based on YOUR uploaded content!</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Syllabus
