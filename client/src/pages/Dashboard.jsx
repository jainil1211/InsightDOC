import React, { useState, useEffect } from 'react'
import { FiFolder, FiFileText, FiLayers, FiMessageSquare, FiAlertCircle } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import FileUpload from '../components/FileUpload'
import DocumentCard from '../components/DocumentCard'
import * as api from '../services/api'

const Dashboard = () => {
  const { user } = useAuth()
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDocuments = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await api.getDocuments()
      // Support { documents: [...] } or array directly
      const docs = Array.isArray(data) ? data : data.documents || []
      setDocuments(docs)
    } catch (err) {
      console.error('Failed to load documents:', err)
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to load documents from server.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

  const handleDeleteDocument = async (id) => {
    try {
      await api.deleteDocument(id)
      setDocuments((prevDocs) => prevDocs.filter((doc) => (doc._id || doc.id) !== id))
    } catch (err) {
      console.error('Failed to delete document:', err)
      alert(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to delete document. Please try again.',
      )
    }
  }

  const handleUploadComplete = () => {
    fetchDocuments()
  }

  // Calculate statistics
  const totalDocuments = documents.length
  const totalPages = documents.reduce((acc, doc) => acc + (doc.pageCount || doc.pages || 0), 0)
  const totalChats = totalDocuments

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header fade-in">
          <div>
            <h1>
              Welcome, <span className="gradient-text">{user?.name || 'Explorer'}</span>
            </h1>
            <p className="dashboard-header-subtitle">
              Manage your PDF documents and start AI-powered conversations.
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="dashboard-stats fade-in">
          <div className="stat-card">
            <div className="stat-icon">
              <FiFolder />
            </div>
            <div className="stat-info">
              <div className="stat-value">{totalDocuments}</div>
              <div className="stat-label">Total Documents</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: 'var(--accent-secondary)' }}>
              <FiLayers />
            </div>
            <div className="stat-info">
              <div className="stat-value">{totalPages}</div>
              <div className="stat-label">Total Pages Indexed</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: 'var(--accent-pink)' }}>
              <FiMessageSquare />
            </div>
            <div className="stat-info">
              <div className="stat-value">{totalChats}</div>
              <div className="stat-label">Active Knowledge Bases</div>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="upload-section fade-in">
          <FileUpload onUploadComplete={handleUploadComplete} />
        </div>

        {/* Documents Section */}
        <div className="documents-section">
          <h2>
            <FiFileText /> Your Documents
          </h2>

          {error && (
            <div className="auth-error fade-in" style={{ marginBottom: '24px' }}>
              <FiAlertCircle />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="documents-grid">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="skeleton"
                  style={{ height: '200px', borderRadius: '16px' }}
                ></div>
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="empty-state fade-in">
              <div className="empty-state-icon">
                <FiFileText />
              </div>
              <h3>No documents yet</h3>
              <p>Upload your first PDF above to begin extracting intelligent answers with AI.</p>
            </div>
          ) : (
            <div className="documents-grid">
              {documents.map((doc) => (
                <DocumentCard
                  key={doc._id || doc.id}
                  document={doc}
                  onDelete={handleDeleteDocument}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
