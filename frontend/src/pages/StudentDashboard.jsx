import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { joinExamByCode } from '../services/api'
import Navbar from '../components/Navbar'
import './Dashboard.css'
import './StudentDashboard.css'

export default function StudentDashboard() {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [exam, setExam] = useState(null)
  const navigate = useNavigate()

  const handleJoin = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await joinExamByCode(code.trim().toUpperCase())
      setExam(res.data)
    } catch (err) {
      setError(err.response?.data || 'Invalid or expired exam code.')
    } finally {
      setLoading(false)
    }
  }

  const typeLabel = { MCQ: 'Multiple Choice', TRUE_FALSE: 'True / False', SHORT_ANSWER: 'One Word Answer' }
  const typeColor = { MCQ: 'badge-purple', TRUE_FALSE: 'badge-cyan', SHORT_ANSWER: 'badge-amber' }
  const formatExpiry = date => new Date(date).toLocaleString()

  return (
    <div className="page">
      <Navbar />
      <div className="page-content fade-in">
        <div className="page-header">
          <div>
            <h1 className="page-title">Join an Exam</h1>
            <p className="page-subtitle">Enter the exam code given</p>
          </div>
          <button className="btn btn-secondary" onClick={() => navigate('/results')}>My Results</button>
        </div>

        <div className="code-entry-card">
          
          <h2 className="code-entry-title">Enter Exam Code</h2>
          <p className="code-entry-sub">Ask your instructor for the exam code</p>
          <form onSubmit={handleJoin} className="code-form">
            <input
              className="code-input"
              placeholder="e.g. EX4821"
              value={code}
              onChange={e => { setCode(e.target.value.toUpperCase()); setExam(null); setError('') }}
              maxLength={10}
              required
            />
            <button type="submit" className="btn btn-primary code-submit" disabled={loading}>
              {loading ? 'Searching...' : 'Find Exam →'}
            </button>
          </form>
          {error && <div className="error-msg" style={{marginTop:12}}>{error}</div>}
        </div>

        {exam && (
          <div className="exam-preview fade-in">
            <p className="ep-found">Exam Found!</p>
            <div className="ep-card">
              <div className="ep-top">
                {exam.subject && <span className="badge badge-purple">{exam.subject}</span>}
                <span className={"badge " + typeColor[exam.questionType]}>{typeLabel[exam.questionType]}</span>
                <span className="exam-timer-badge">{exam.durationMinutes} min</span>
              </div>
              <h2 className="ep-title">{exam.title}</h2>
              <div className="ep-meta">
                <span>Code: <strong>{exam.examCode}</strong></span>
                <span>Expires: <strong>{formatExpiry(exam.expiryDate)}</strong></span>
                <span>{exam.questions?.length || 0} questions</span>
              </div>
              <div className="ep-rules">
                <span>Timer starts when you begin</span>
                <span>Only one attempt allowed</span>
                <span>Auto-submits when time runs out</span>
              </div>
              <button className="btn btn-primary ep-start" onClick={() => navigate("/exam/" + exam.id)}>
                Start Exam →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
