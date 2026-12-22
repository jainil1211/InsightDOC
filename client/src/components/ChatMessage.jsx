import React, { useState } from 'react'
import { FiCpu, FiChevronDown, FiChevronUp, FiBookOpen } from 'react-icons/fi'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const ChatMessage = ({ message }) => {
  const [showSources, setShowSources] = useState(false)
  const isUser = message.role === 'user'

  const formatTime = (timeValue) => {
    if (!timeValue) return ''
    try {
      const date = new Date(timeValue)
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  const renderSources = () => {
    if (!message.sources || message.sources.length === 0) return null

    return (
      <div className="message-sources">
        <button
          type="button"
          className="source-toggle"
          onClick={() => setShowSources(!showSources)}
        >
          <FiBookOpen />
          <span>
            {showSources ? 'Hide' : 'View'} {message.sources.length} Source
            {message.sources.length > 1 ? 's' : ''}
          </span>
          {showSources ? <FiChevronUp /> : <FiChevronDown />}
        </button>

        {showSources && (
          <div className="sources-list fade-in">
            {message.sources.map((source, index) => {
              const pageNumber =
                source.page ||
                source.metadata?.page ||
                source.metadata?.loc?.pageNumber ||
                (typeof source.pageNumber !== 'undefined' ? source.pageNumber : null)

              const rawScore = source.score ?? source.similarity ?? null
              const formattedScore =
                rawScore !== null
                  ? typeof rawScore === 'number'
                    ? rawScore <= 1
                      ? `${Math.round(rawScore * 100)}% match`
                      : `${Math.round(rawScore)}% match`
                    : `${rawScore}`
                  : null

              const snippetText =
                source.text ||
                source.content ||
                source.pageContent ||
                (typeof source === 'string' ? source : '')

              return (
                <div key={index} className="source-item">
                  <div className="source-item-header">
                    <span className="source-page gradient-text">
                      {pageNumber !== null ? `Page ${pageNumber}` : `Source Ref #${index + 1}`}
                    </span>
                    {formattedScore && <span className="source-score">{formattedScore}</span>}
                  </div>
                  {snippetText && <p className="source-text">"{snippetText}"</p>}
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`chat-message ${isUser ? 'message-user' : 'message-assistant'}`}>
      {!isUser && (
        <div className="message-avatar" title="InsightDOC AI">
          <FiCpu />
        </div>
      )}
      <div className="message-bubble">
        <div className="message-content">
          {isUser ? (
            message.content
          ) : (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          )}
        </div>
        {renderSources()}
        {message.timestamp && (
          <div className="message-time">{formatTime(message.timestamp)}</div>
        )}
      </div>
    </div>
  )
}

export default ChatMessage
