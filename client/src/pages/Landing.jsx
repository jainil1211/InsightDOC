import React from 'react'
import { Link } from 'react-router-dom'
import { FiUploadCloud, FiCpu, FiMessageSquare, FiArrowRight, FiCheckCircle } from 'react-icons/fi'

const Landing = () => {
  const scrollToFeatures = () => {
    const el = document.getElementById('features')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="landing">
      {/* Hero Section */}
      <section className="landing-hero">
        <div className="hero-pill fade-in">
          <FiCpu /> Powered by Next-Gen RAG & Gemini AI
        </div>

        <div className="hero-content fade-in fade-in-stagger-1">
          <h1>
            Your Documents, <br />
            <span className="gradient-text">Intelligently Answered</span>
          </h1>
          <p>
            Transform static PDFs into interactive, knowledgeable conversational partners.
            Ask questions, discover instant insights, and verify facts with precise source citations.
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary">
              Get Started Free <FiArrowRight />
            </Link>
            <button type="button" onClick={scrollToFeatures} className="btn btn-secondary">
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="landing-features" id="features">
        <div className="section-header fade-in">
          <h2>
            Engineered for <span className="gradient-text">Instant Insight</span>
          </h2>
          <p>Cutting-edge retrieval architecture designed to analyze complex documents with pinpoint accuracy.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card fade-in fade-in-stagger-1">
            <div className="feature-icon">
              <FiUploadCloud />
            </div>
            <h3>Upload Documents</h3>
            <p>
              Simply upload any PDF document and our system processes it instantly with semantic text chunking and metadata preservation.
            </p>
          </div>

          <div className="feature-card fade-in fade-in-stagger-2">
            <div className="feature-icon">
              <FiCpu />
            </div>
            <h3>AI-Powered Analysis</h3>
            <p>
              Powered by Google Gemini AI and state-of-the-art vector embeddings for deep semantic comprehension and context extraction.
            </p>
          </div>

          <div className="feature-card fade-in fade-in-stagger-3">
            <div className="feature-icon">
              <FiMessageSquare />
            </div>
            <h3>Ask Anything</h3>
            <p>
              Get accurate, contextual answers with source references, confidence metrics, and direct page citations from your files.
            </p>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="landing-how-it-works">
        <div className="section-header fade-in">
          <h2>
            How It <span className="gradient-text">Works</span>
          </h2>
          <p>Three straightforward steps to unlock the intelligence inside your documents.</p>
        </div>

        <div className="steps-container">
          <div className="step fade-in fade-in-stagger-1">
            <div className="step-number">1</div>
            <h4>Upload your PDF</h4>
            <p>Drag and drop your document into InsightDOC for fast cloud parsing and automated chunking.</p>
          </div>

          <div className="step fade-in fade-in-stagger-2">
            <div className="step-number">2</div>
            <h4>AI Indexing & Vectorization</h4>
            <p>Gemini embeddings vectorize your content into a high-dimensional semantic search space.</p>
          </div>

          <div className="step fade-in fade-in-stagger-3">
            <div className="step-number">3</div>
            <h4>Ask & Discover Answers</h4>
            <p>Chat naturally with your document, verify cited sources, and extract critical intelligence.</p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Landing
