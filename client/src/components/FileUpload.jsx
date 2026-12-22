import React, { useState, useRef } from 'react'
import { FiUploadCloud, FiFile, FiX, FiCheck, FiAlertCircle } from 'react-icons/fi'
import * as api from '../services/api'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

const FileUpload = ({ onUploadComplete }) => {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)

  const validateAndSetFile = (selectedFile) => {
    setError(null)
    if (!selectedFile) return

    if (
      selectedFile.type !== 'application/pdf' &&
      !selectedFile.name.toLowerCase().endsWith('.pdf')
    ) {
      setError('Only PDF documents are supported.')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('File size exceeds the 10MB limit.')
      return
    }

    setFile(selectedFile)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0])
    }
  }

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0])
    }
  }

  const handleRemoveFile = () => {
    setFile(null)
    setProgress(0)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleUpload = async () => {
    if (!file || uploading) return

    setUploading(true)
    setProgress(0)
    setError(null)

    const formData = new FormData()
    formData.append('document', file)

    try {
      const response = await api.uploadDocument(formData, (progressEvent) => {
        if (progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setProgress(percent)
        }
      })

      setProgress(100)
      setTimeout(() => {
        setFile(null)
        setUploading(false)
        setProgress(0)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
        if (onUploadComplete) {
          onUploadComplete(response)
        }
      }, 500)
    } catch (err) {
      console.error('Upload error:', err)
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to upload document. Please try again.',
      )
      setUploading(false)
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB'
    const kb = bytes / 1024
    if (kb < 1024) return `${kb.toFixed(1)} KB`
    return `${(kb / 1024).toFixed(1)} MB`
  }

  return (
    <div className="file-upload">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept=".pdf,application/pdf"
        style={{ display: 'none' }}
      />

      {!file ? (
        <div
          className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="upload-icon">
            <FiUploadCloud />
          </div>
          <p>
            Drag & drop your PDF here, or <span className="browse-text">browse files</span>
          </p>
          <span className="upload-hint">Supported format: PDF up to 10MB</span>
        </div>
      ) : (
        <div className="file-info fade-in">
          <div className="file-info-header">
            <div className="file-info-details">
              <div className="file-info-icon">
                <FiFile />
              </div>
              <div className="file-info-text">
                <div className="file-name">{file.name}</div>
                <div className="file-size">{formatFileSize(file.size)}</div>
              </div>
            </div>

            {!uploading && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleRemoveFile}
                style={{ padding: '8px 12px' }}
                title="Remove file"
              >
                <FiX />
              </button>
            )}
          </div>

          {uploading && (
            <div className="progress-bar-container">
              <div className="progress-bar" style={{ width: `${progress}%` }}></div>
            </div>
          )}

          <div className="upload-actions">
            {!uploading ? (
              <button type="button" className="btn btn-primary" onClick={handleUpload}>
                <FiUploadCloud /> Upload & Process
              </button>
            ) : (
              <button type="button" className="btn btn-primary" disabled>
                <span className="spinner spinner-sm" style={{ marginRight: '6px' }}></span>
                Processing ({progress}%)...
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="upload-error fade-in">
          <FiAlertCircle />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}

export default FileUpload
