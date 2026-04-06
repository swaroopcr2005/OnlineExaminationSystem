import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getExamById, getExamQuestions, addQuestion, updateQuestion, deleteQuestion } from '../services/api'
import Navbar from '../components/Navbar'
import ConfirmModal from '../components/ConfirmModal'
import './ManageExam.css'

const QUESTION_TYPES = ['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER']
const typeLabel = { MCQ: 'Multiple Choice', TRUE_FALSE: 'True / False', SHORT_ANSWER: 'One Word Answer' }
const typeColor = { MCQ: 'badge-purple', TRUE_FALSE: 'badge-cyan', SHORT_ANSWER: 'badge-amber' }

const blankForm = {
  questionType: 'MCQ',
  questionText: '',
  optionA: '', optionB: '', optionC: '', optionD: '',
  correctAnswer: '',
  marks: 1,
}

export default function ManageExam() {
  const { examId } = useParams()
  const navigate = useNavigate()
  const [exam, setExam] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(blankForm)
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [confirm, setConfirm] = useState(null)

  const load = () => {
    Promise.all([getExamById(examId), getExamQuestions(examId)])
      .then(([e, q]) => { setExam(e.data); setQuestions(q.data); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { load() }, [examId])

  const handleChange = e => {
    const { name, value } = e.target
    // When question type changes, reset fields that depend on it
    if (name === 'questionType') {
      setForm(f => ({ ...blankForm, questionType: value }))
    } else {
      setForm(f => ({ ...f, [name]: value }))
    }
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = { ...form, marks: Number(form.marks) }
      if (editId) {
        await updateQuestion(editId, payload)
        setSuccess('Question updated!')
      } else {
        await addQuestion(examId, payload)
        setSuccess('Question added!')
      }
      setForm(blankForm)
      setEditId(null)
      setShowForm(false)
      load()
    } catch (err) {
      setError(err.response?.data || 'Failed to save question.')
    } finally {
      setSaving(false)
      setTimeout(() => setSuccess(''), 3000)
    }
  }

  const handleEdit = q => {
    setForm({
      questionType: q.questionType || exam?.questionType || 'MCQ',
      questionText: q.questionText,
      optionA: q.optionA || '',
      optionB: q.optionB || '',
      optionC: q.optionC || '',
      optionD: q.optionD || '',
      correctAnswer: q.correctAnswer,
      marks: q.marks,
    })
    setEditId(q.id)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = id => {
    setConfirm({
      message: 'Delete this question?',
      onConfirm: async () => {
        setConfirm(null)
        try { await deleteQuestion(id); load() }
        catch { setError('Failed to delete question.') }
      },
    })
  }

  const cancelForm = () => {
    setForm(blankForm)
    setEditId(null)
    setShowForm(false)
    setError('')
  }

  // Derive UI flags from the FORM's questionType (not the exam's)
  const isMCQ = form.questionType === 'MCQ'
  const isTF  = form.questionType === 'TRUE_FALSE'
  const isSA  = form.questionType === 'SHORT_ANSWER'

  const totalMarks = questions.reduce((a, q) => a + q.marks, 0)

  // Helper: resolve display type for a saved question
  const qType = q => q.questionType || exam?.questionType || 'MCQ'

  if (loading) return (
    <div className="page"><Navbar />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text2)' }}>Loading...</div>
    </div>
  )

  return (
    <div className="page">
      <Navbar />
      {confirm && <ConfirmModal message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}
      <div className="page-content fade-in">

        {/* Header */}
        <div className="manage-header">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin')}>← Back</button>
          <div className="manage-title-block">
            <h1 className="page-title">{exam?.title}</h1>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginTop: 6 }}>
              <span style={{ color: 'var(--text2)', fontSize: 14 }}>{exam?.durationMinutes} min</span>
              <span style={{ color: 'var(--text2)', fontSize: 14 }}>{questions.length} questions</span>
              <span style={{ color: 'var(--text2)', fontSize: 14 }}>{totalMarks} total marks</span>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditId(null); setForm(blankForm) }}>
            + Add Question
          </button>
        </div>

        {success && <div className="success-msg" style={{ marginBottom: 16 }}>{success}</div>}

        {/* Add / Edit Form */}
        {showForm && (
          <div className="question-form-card fade-in">
            <h2 className="modal-title" style={{ marginBottom: 20 }}>{editId ? 'Edit Question' : 'Add Question'}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* ── Question Type selector ── */}
              <div className="form-group">
                <label>Question Type</label>
                <select name="questionType" value={form.questionType} onChange={handleChange}>
                  {QUESTION_TYPES.map(t => (
                    <option key={t} value={t}>{typeLabel[t]}</option>
                  ))}
                </select>
              </div>

              {/* ── Question text ── */}
              <div className="form-group">
                <label>Question Text</label>
                <textarea
                  name="questionText"
                  rows={3}
                  placeholder="Enter your question..."
                  value={form.questionText}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* ── MCQ options ── */}
              {isMCQ && (
                <div className="options-grid">
                  {['A', 'B', 'C', 'D'].map(opt => (
                    <div className="form-group" key={opt}>
                      <label>Option {opt}</label>
                      <input
                        name={`option${opt}`}
                        value={form[`option${opt}`]}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* ── Correct Answer ── */}
              <div className="form-group">
                <label>
                  Correct Answer
                  {isMCQ && <span style={{ color: 'var(--text3)', fontWeight: 'normal' }}> (A, B, C or D)</span>}
                  {isTF  && <span style={{ color: 'var(--text3)', fontWeight: 'normal' }}> (TRUE or FALSE)</span>}
                  {isSA  && <span style={{ color: 'var(--text3)', fontWeight: 'normal' }}> (one word answer)</span>}
                </label>
                {isTF ? (
                  <select name="correctAnswer" value={form.correctAnswer} onChange={handleChange} required>
                    <option value="">Select...</option>
                    <option value="TRUE">TRUE</option>
                    <option value="FALSE">FALSE</option>
                  </select>
                ) : (
                  <input
                    name="correctAnswer"
                    placeholder={isMCQ ? 'e.g. A' : 'One word answer'}
                    maxLength={isSA ? 20 : undefined}
                    value={form.correctAnswer}
                    onChange={handleChange}
                    required
                  />
                )}
              </div>

              {/* ── Marks ── */}
              <div className="form-group" style={{ maxWidth: 200 }}>
                <label>Marks for this question</label>
                <input type="number" name="marks" min={1} value={form.marks} onChange={handleChange} required />
              </div>

              {error && <div className="error-msg">{error}</div>}

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={cancelForm}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editId ? 'Update Question' : 'Add Question'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Questions List */}
        {questions.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">❓</span>
            <h3>No questions yet</h3>
            <p>Click "Add Question" to start building your exam.</p>
          </div>
        ) : (
          <div className="questions-list">
            {questions.map((q, i) => {
              const qt = qType(q)
              return (
                <div key={q.id} className="question-item fade-in">
                  <div className="qi-left">
                    <span className="qi-number">{i + 1}</span>
                  </div>
                  <div className="qi-body">
                    {/* Per-question type badge */}
                    <span className={`badge ${typeColor[qt]}`} style={{ marginBottom: 6, display: 'inline-block' }}>
                      {typeLabel[qt]}
                    </span>
                    <p className="qi-text">{q.questionText}</p>

                    {qt === 'MCQ' && (
                      <div className="qi-options">
                        {['A', 'B', 'C', 'D'].map(opt => q[`option${opt}`] && (
                          <span key={opt} className={`qi-option ${q.correctAnswer === opt ? 'correct' : ''}`}>
                            {opt}: {q[`option${opt}`]}
                          </span>
                        ))}
                      </div>
                    )}
                    {qt === 'TRUE_FALSE' && (
                      <div className="qi-options">
                        <span className="qi-option correct">{q.correctAnswer}</span>
                      </div>
                    )}
                    {qt === 'SHORT_ANSWER' && (
                      <div className="qi-options">
                        <span className="qi-option correct">Answer: {q.correctAnswer}</span>
                      </div>
                    )}
                  </div>
                  <div className="qi-right">
                    <span className="qi-marks">{q.marks} {q.marks === 1 ? 'mark' : 'marks'}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(q)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(q.id)}>Delete</button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
