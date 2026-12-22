import React from 'react'
import { Link } from 'react-router-dom'
import { FiFile, FiTrash2, FiMessageSquare, FiClock, FiLayers } from 'react-icons/fi'

const DocumentCard = ({ document, onDelete }) => {
  const docId = document._id || document.id
  const title = document.originalName || document.filename || document.name || 'Untitled Document.pdf'
  const pageCount = document.pageCount ?? document.pages ?? '—'
  const status = document.status || 'ready'

  const formatFileSize = (bytes) => {
    if (!bytes || isNaN(bytes)) return '0 KB'
    if (bytes < 1024) return `${bytes} B`
    const kb = bytes / 1024
    if (kb < 1024) return `${kb.toFixed(1)} KB`
    const mb = kb / 1024
    return `${mb.toFixed(1)} MB`
  }

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Recently'
    try {
      const date = new Date(dateValue)
      return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch {
      return 'Recently'
    }
  }

  const handleDelete = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const confirmDelete = window.confirm(`Are you sure you want to delete "${title}"?`)
    if (confirmDelete && onDelete) {
      onDelete(docId)
    }
  }

  const getStatusBadge = () => {
    const s = (status || '').toLowerCase()
    if (s === 'ready' || s === 'completed' || s === 'processed') {
      return <span className="badge badge-success">Ready</span>
    }
    if (s === 'processing' || s === 'pending') {
      return <span className="badge badge-processing">Processing</span>
    }
    return <span className="badge badge-error">{s || 'Error'}</span>
  }

  return (
    <div className="document-card fade-in">
      <div>
        <div className="document-card-header">
          <div className="document-icon">
            <FiFile />
          </div>
          {getStatusBadge()}
        </div>

        <h3 className="document-card-title" title={title}>
          {title}
        </h3>

        <div className="document-card-meta">
          <span className="meta-item">
            <FiLayers /> {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
          </span>
          <span className="meta-item">
            {formatFileSize(document.fileSize || document.size)}
          </span>
          <span className="meta-item">
            <FiClock /> {formatDate(document.createdAt)}
          </span>
        </div>
      </div>

      <div className="document-card-actions">
        <Link to={`/chat/${docId}`} className="btn btn-primary chat-btn">
          <FiMessageSquare /> Chat
        </Link>
        <button
          onClick={handleDelete}
          className="btn btn-danger delete-btn"
          title="Delete document"
          aria-label="Delete document"
        >
          <FiTrash2 />
        </button>
      </div>
    </div>
  )
}

export default DocumentCard
