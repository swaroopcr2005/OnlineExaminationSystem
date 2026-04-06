import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getMyResults, getMySubmissionDetail } from '../services/api'
import Navbar from '../components/Navbar'
import './Dashboard.css'
import './Results.css'

const gradeColor = g => {
  if (g === 'A+' || g === 'A') return 'badge-green'
  if (g === 'B') return 'badge-cyan'
  if (g === 'C') return 'badge-amber'
  return 'badge-red'
}

// ── Review Modal ─────────────────────────────────────────────────────────────
function ReviewModal({ submissionId, onClose }) {
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMySubmissionDetail(submissionId)
      .then(res => { setDetail(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [submissionId])

  return (
    <div className="review-overlay" onClick={onClose}>
      <div className="review-modal" onClick={e => e.stopPropagation()}>
        <div className="review-modal-header">
          <div>
            <h2>{detail?.examTitle || 'Loading...'}</h2>
            {detail && (
              <div className="review-summary">
                <span>Score: <strong>{detail.score}/{detail.totalMarks}</strong></span>
                <span>Percentage: <strong>{detail.percentage}</strong></span>
                <span>Grade: <strong>{detail.grade}</strong></span>
              </div>
            )}
          </div>
          <button className="review-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="review-modal-body">
          {loading ? (
            <div style={{ color: 'var(--text2)', textAlign: 'center', padding: 32 }}>Loading review...</div>
          ) : !detail ? (
            <div style={{ color: 'var(--text2)', textAlign: 'center', padding: 32 }}>Failed to load.</div>
          ) : (
            detail.questions.map((q, i) => <QuestionReviewCard key={q.questionId} q={q} index={i} />)
          )}
        </div>
      </div>
    </div>
  )
}

// ── Single question review card ───────────────────────────────────────────────
function QuestionReviewCard({ q, index }) {
  const skipped = !q.studentAnswer || q.studentAnswer === ''
  const status = skipped ? 'skipped' : q.correct ? 'correct' : 'wrong'
  const qt = q.questionType || 'MCQ'

  return (
    <div className={`rq-card ${status}`}>
      <div className="rq-header">
        <span className="rq-num">{index + 1}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', flex: 1 }}>
          {status === 'correct' ? 'Correct' : status === 'wrong' ? 'Wrong' : 'Not Answered'}
        </span>
        <span className="rq-marks-badge">
          {q.marksAwarded}/{q.marks} marks
        </span>
        <span className="rq-status-icon">
          {status === 'correct' ? '' : status === 'wrong' ? '' : ''}
        </span>
      </div>
      <div className="rq-body">
        <p className="rq-question-text">{q.questionText}</p>

        {/* MCQ — show all options, highlight correct green, student-wrong red */}
        {!skipped && qt === 'MCQ' && (
          <div className="rq-options">
            {['A', 'B', 'C', 'D'].map(opt => {
              const val = q[`option${opt}`]
              if (!val) return null
              const isCorrect = q.correctAnswer === opt
              const isStudentPick = q.studentAnswer === opt
              const cls = isCorrect
                ? 'opt-correct'
                : (isStudentPick && !q.correct) ? 'opt-student-wrong' : ''
              return (
                <div key={opt} className={`rq-option ${cls}`}>
                  <span className="rq-opt-letter">{opt}</span>
                  <span>{val}</span>
                  {isCorrect && <span style={{ marginLeft: 'auto', fontSize: 12 }}> Correct</span>}
                  {isStudentPick && !isCorrect && <span style={{ marginLeft: 'auto', fontSize: 12 }}> Your answer</span>}
                </div>
              )
            })}
          </div>
        )}

        {/* TRUE_FALSE / SHORT_ANSWER — show answer row */}
        {!skipped && (qt === 'TRUE_FALSE' || qt === 'SHORT_ANSWER') && (
          <div className="rq-answer-row">
            <span>
              <span className="rq-answer-label">Correct answer: </span>
              <span className="rq-answer-val correct-val">{q.correctAnswer}</span>
            </span>
            <span>
              <span className="rq-answer-label">Your answer: </span>
              <span className={`rq-answer-val ${q.correct ? 'correct-val' : 'wrong-val'}`}>{q.studentAnswer}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Main Results page ─────────────────────────────────────────────────────────
export default function Results() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [reviewId, setReviewId] = useState(null)
  const [search, setSearch] = useState('')
  const location = useLocation()
  const freshResult = location.state?.result
  const autoSubmitted = location.state?.auto

  useEffect(() => {
    getMyResults()
      .then(res => { setResults(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="page">
      <Navbar />
      <div className="page-content fade-in">

        {/* Fresh result banner */}
        {freshResult && (
          <div className="result-banner">
            {autoSubmitted && <div className="auto-submit-note">Time's up! Your exam was auto-submitted.</div>}
            <div className="result-hero">
              <div className="result-score-ring">
                <svg viewBox="0 0 120 120" className="ring-svg">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border)" strokeWidth="10" />
                  <circle cx="60" cy="60" r="50" fill="none" stroke="url(#grad)" strokeWidth="10"
                    strokeDasharray={`${(freshResult.score / freshResult.totalMarks) * 314} 314`}
                    strokeLinecap="round" transform="rotate(-90 60 60)" />
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#7c3aed" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="ring-text">
                  <span className="ring-score">{freshResult.score}</span>
                  <span className="ring-total">/{freshResult.totalMarks}</span>
                </div>
              </div>
              <div className="result-details">
                <h2>{freshResult.examTitle}</h2>
                <div className="result-stats">
                  <div className="rs"><span className="rs-val">{freshResult.percentage}</span><span className="rs-label">Score</span></div>
                  <div className="rs"><span className={`badge ${gradeColor(freshResult.grade)} rs-val`}>{freshResult.grade}</span><span className="rs-label">Grade</span></div>
                  <div className="rs"><span className="rs-val">{freshResult.score}/{freshResult.totalMarks}</span><span className="rs-label">Marks</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="page-header" style={{ marginTop: freshResult ? 32 : 0 }}>
          <div>
            <h1 className="page-title">My Results</h1>
            <p className="page-subtitle">Click any exam to review your answers</p>
          </div>
        </div>

        {/* Search bar */}
        {results.length > 0 && (
          <div className="search-bar-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              type="text"
              placeholder="Search by exam name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')}>×</button>
            )}
          </div>
        )}

        {loading ? (
          <div style={{ color: 'var(--text2)', textAlign: 'center', padding: '40px' }}>Loading results...</div>
        ) : results.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"></span>
            <h3>No results yet</h3>
            <p>Complete an exam to see your results here.</p>
          </div>
        ) : (
          <div className="results-list">
            {(() => {
              const filtered = results.filter(r =>
                r.examTitle?.toLowerCase().includes(search.toLowerCase())
              )
              if (filtered.length === 0)
                return <p className="search-no-results">No results match "{search}"</p>
              return filtered.map(r => (
                <button
                  key={r.submissionId}
                  className="result-card-btn"
                  onClick={() => setReviewId(r.submissionId)}
                >
                  <div className="rc-info">
                    <h3 className="rc-title">{r.examTitle}</h3>
                    <p className="rc-date">{new Date(r.submittedAt).toLocaleString()}</p>
                    <p className="result-card-hint">Click to review answers →</p>
                  </div>
                  <div className="rc-stats">
                    <span>{r.score}/{r.totalMarks} marks</span>
                    <span>{r.percentage}</span>
                    <span className={`badge ${gradeColor(r.grade)}`}>{r.grade}</span>
                  </div>
                </button>
              ))
            })()}
          </div>
        )}
      </div>

      {reviewId && <ReviewModal submissionId={reviewId} onClose={() => setReviewId(null)} />}
    </div>
  )
}
