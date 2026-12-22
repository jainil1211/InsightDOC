import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  FiSend,
  FiArrowLeft,
  FiFile,
  FiLayers,
  FiCalendar,
  FiHardDrive,
  FiInfo,
  FiMessageSquare,
  FiAlertCircle,
  FiX,
} from 'react-icons/fi'
import ChatMessage from '../components/ChatMessage'
import * as api from '../services/api'

const Chat = () => {
  const { documentId } = useParams()
  const navigate = useNavigate()

  const [document, setDocument] = useState(null)
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [sending, setSending] = useState(false)
  const [docLoading, setDocLoading] = useState(true)
  const [chatError, setChatError] = useState(null)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
  }

  useEffect(() => {
    const loadChatData = async () => {
      try {
        setDocLoading(true)
        setChatError(null)

        // Fetch document details and chat history concurrently
        const [docData, historyData] = await Promise.all([
          api.getDocument(documentId),
          api.getChatHistory(documentId).catch((err) => {
            console.warn('Could not fetch prior chat history:', err)
            return []
          }),
        ])

        setDocument(docData.document || docData)

        // Standardize history messages
        const rawHistory = Array.isArray(historyData)
          ? historyData
          : historyData.messages || historyData.history || []

        const formatted = rawHistory.map((item) => ({
          role: item.role || (item.isUser ? 'user' : 'assistant'),
          content: item.content || item.message || item.text || '',
          sources: item.sources || [],
          timestamp: item.timestamp || item.createdAt || new Date().toISOString(),
        }))

        setMessages(formatted)
      } catch (err) {
        console.error('Error loading chat session:', err)
        setChatError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            'Failed to load document or chat session.',
        )
      } finally {
        setDocLoading(false)
      }
    }

    if (documentId) {
      loadChatData()
    }
  }, [documentId])

  useEffect(() => {
    scrollToBottom()
  }, [messages, sending])

  const handleTextareaInput = (e) => {
    setQuestion(e.target.value)
    // Auto resize
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleSendMessage = async (textToSend) => {
    const query = (textToSend || question).trim()
    if (!query || sending) return

    setChatError(null)
    const userMsg = {
      role: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMsg])
    setQuestion('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    setSending(true)

    try {
      const response = await api.askQuestion(documentId, query)

      const assistantMsg = {
        role: 'assistant',
        content: response.answer || response.response || response.message || 'No answer generated.',
        sources: response.sources || [],
        timestamp: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, assistantMsg])
    } catch (err) {
      console.error('Ask question error:', err)
      setChatError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to retrieve answer from AI. Please try again.',
      )
    } finally {
      setSending(false)
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes || isNaN(bytes)) return '—'
    if (bytes < 1024) return `${bytes} B`
    const kb = bytes / 1024
    if (kb < 1024) return `${kb.toFixed(1)} KB`
    return `${(kb / 1024).toFixed(1)} MB`
  }

  const formatDate = (dateValue) => {
    if (!dateValue) return '—'
    try {
      return new Date(dateValue).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch {
      return '—'
    }
  }

  const starterPrompts = [
    'Can you give me an executive summary of this document?',
    'What are the key points and findings discussed here?',
    'What conclusions or actionable recommendations are provided?',
  ]

  return (
    <div className="chat-page">
      {/* Mobile Top Bar */}
      <div className="chat-header-mobile">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate('/dashboard')}
          style={{ padding: '6px 12px', fontSize: '0.85rem' }}
        >
          <FiArrowLeft /> Back
        </button>

        <span
          style={{
            fontWeight: 600,
            fontSize: '0.9rem',
            maxWidth: '180px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {document?.originalName || 'Document Chat'}
        </span>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          style={{ padding: '6px 12px' }}
          aria-label="Toggle document details"
        >
          {mobileSidebarOpen ? <FiX /> : <FiInfo />}
        </button>
      </div>

      {/* Sidebar: Document Metadata */}
      <aside className={`chat-sidebar ${mobileSidebarOpen ? 'open' : ''}`}>
        <div className="chat-sidebar-header">
          <div className="document-icon" style={{ width: '40px', height: '40px', fontSize: '1.2rem' }}>
            <FiFile />
          </div>
          <div>
            <h3>Document Details</h3>
            <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>
              Indexed & Ready
            </span>
          </div>
        </div>

        {docLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="skeleton" style={{ height: '50px' }}></div>
            <div className="skeleton" style={{ height: '50px' }}></div>
            <div className="skeleton" style={{ height: '50px' }}></div>
          </div>
        ) : document ? (
          <>
            <div className="sidebar-info">
              <div className="sidebar-info-label">File Name</div>
              <div className="sidebar-info-value" title={document.originalName || document.filename}>
                {document.originalName || document.filename || 'Document.pdf'}
              </div>
            </div>

            <div className="sidebar-info">
              <div className="sidebar-info-label">
                <FiLayers style={{ marginRight: '4px' }} /> Pages
              </div>
              <div className="sidebar-info-value">
                {document.pageCount ?? document.pages ?? '—'} pages
              </div>
            </div>

            <div className="sidebar-info">
              <div className="sidebar-info-label">
                <FiHardDrive style={{ marginRight: '4px' }} /> File Size
              </div>
              <div className="sidebar-info-value">
                {formatFileSize(document.fileSize || document.size)}
              </div>
            </div>

            <div className="sidebar-info">
              <div className="sidebar-info-label">
                <FiCalendar style={{ marginRight: '4px' }} /> Uploaded On
              </div>
              <div className="sidebar-info-value">{formatDate(document.createdAt)}</div>
            </div>
          </>
        ) : (
          <p style={{ color: 'var(--text-muted)' }}>Document not found</p>
        )}

        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="btn btn-secondary back-btn"
        >
          <FiArrowLeft /> Back to Dashboard
        </button>
      </aside>

      {/* Main Chat Area */}
      <main className="chat-main">
        {chatError && (
          <div
            className="auth-error fade-in"
            style={{ margin: '16px 24px 0', display: 'flex', alignItems: 'center' }}
          >
            <FiAlertCircle style={{ marginRight: '8px' }} />
            <span>{chatError}</span>
          </div>
        )}

        {/* Message Stream */}
        <div className="chat-messages">
          {messages.length === 0 && !docLoading ? (
            <div className="chat-empty fade-in">
              <div className="chat-empty-icon">
                <FiMessageSquare />
              </div>
              <h3>Ask anything about this document</h3>
              <p>
                InsightDOC uses semantic retrieval to parse your PDF and provide contextually verified answers with sources.
              </p>

              <div className="prompt-chips">
                {starterPrompts.map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="prompt-chip"
                    onClick={() => handleSendMessage(promptText)}
                  >
                    "{promptText}"
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, index) => <ChatMessage key={index} message={msg} />)
          )}

          {sending && (
            <div className="typing-indicator fade-in">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Form */}
        <div className="chat-input-area">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage()
            }}
            className="chat-input-wrapper"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              placeholder="Ask a question about this document... (Enter to send, Shift+Enter for newline)"
              value={question}
              onChange={handleTextareaInput}
              onKeyDown={handleKeyDown}
              disabled={sending || docLoading}
            />

            <button
              type="submit"
              className="btn btn-primary send-btn"
              disabled={!question.trim() || sending || docLoading}
              title="Send question"
              aria-label="Send question"
            >
              <FiSend />
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default Chat
