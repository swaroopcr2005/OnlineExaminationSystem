import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createExam, deleteExam, getAdminStats, getAdminExams, getAdminStudents } from "../services/api";
import Navbar from "../components/Navbar";
import ConfirmModal from "../components/ConfirmModal";
import { useAuth } from "../context/AuthContext";
import "./AdminDashboard.css";

const QUESTION_TYPES = ["MCQ", "TRUE_FALSE", "SHORT_ANSWER"];
const typeLabel = { MCQ: "Multiple Choice", TRUE_FALSE: "True / False", SHORT_ANSWER: "One Word Answer" };
const typeColor = { MCQ: "badge-purple", TRUE_FALSE: "badge-cyan", SHORT_ANSWER: "badge-amber" };

// Avatar background colours cycling through accent palette
const AVATAR_COLORS = ["#6d28d9","#0891b2","#059669","#d97706","#dc2626","#7c3aed","#0284c7","#db2777"];
const avatarColor = (id) => AVATAR_COLORS[id % AVATAR_COLORS.length];

// ── Reusable detail modal shell ──────────────────────────────────────────────
function DetailModal({ title, onClose, children }) {
  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-modal" onClick={e => e.stopPropagation()}>
        <div className="detail-modal-header">
          <h2>{title}</h2>
          <button className="detail-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="detail-modal-body">{children}</div>
      </div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [exams, setExams] = useState([]);
  const [studentCount, setStudentCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // create-exam form
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ subject: "", title: "", questionType: "MCQ", durationMinutes: 30, examCode: "", expiryDate: "", expiryHour: "12", expiryMinute: "00", expiryAmPm: "AM" });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null);

  // detail modals: null | 'students' | 'questions' | 'exams'
  const [modal, setModal] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    Promise.all([getAdminExams(), getAdminStats()])
      .then(([er, sr]) => {
        setExams(Array.isArray(er.data) ? er.data : []);
        setStudentCount(sr.data.students || 0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openModal = async (type) => {
    setModal(type);
    if (type === "students" && students.length === 0) {
      setStudentsLoading(true);
      try { const res = await getAdminStudents(); setStudents(res.data); }
      catch { /* ignore */ }
      finally { setStudentsLoading(false); }
    }
  };

  const handleCreate = async e => {
    e.preventDefault(); setError(""); setCreating(true);
    try {
      let hour = parseInt(form.expiryHour);
      if (form.expiryAmPm === "PM" && hour !== 12) hour += 12;
      if (form.expiryAmPm === "AM" && hour === 12) hour = 0;
      await createExam({
        ...form,
        examCode: form.examCode.toUpperCase().trim(),
        durationMinutes: Number(form.durationMinutes),
        expiryDate: `${form.expiryDate}T${String(hour).padStart(2,"0")}:${form.expiryMinute}:00`,
      });
      setShowCreate(false);
      setForm({ subject: "", title: "", questionType: "MCQ", durationMinutes: 30, examCode: "", expiryDate: "", expiryHour: "12", expiryMinute: "00", expiryAmPm: "AM" });
      load();
    } catch (err) { setError(err.response?.data || "Failed to create exam."); }
    finally { setCreating(false); }
  };

  const handleDelete = examId => setConfirm({
    message: "Delete this exam and all its questions?",
    onConfirm: async () => {
      setConfirm(null);
      try { await deleteExam(examId); load(); }
      catch { setError("Failed to delete exam."); }
    },
  });

  const totalQuestions = exams.reduce((a, e) => a + (e.questions?.length || 0), 0);
  const [examSearch, setExamSearch] = useState('');

  return (
    <div className="page">
      <Navbar />
      {confirm && <ConfirmModal message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

      <div className="page-content fade-in">

        {/* ── Clickable stat cards ── */}
        <div className="stats-row">
          {/* Total Exams */}
          <button className="stat-card-btn" onClick={() => openModal("exams")}>
            <span className="stat-icon"></span>
            <span className="stat-value">{exams.length}</span>
            <span className="stat-label">Total Exams</span>
            <span className="stat-hint">Click to view →</span>
          </button>

          {/* Total Questions */}
          <button className="stat-card-btn" onClick={() => openModal("questions")}>
            <span className="stat-icon"></span>
            <span className="stat-value">{totalQuestions}</span>
            <span className="stat-label">Total Questions</span>
            <span className="stat-hint">Click to view →</span>
          </button>

          {/* Students Enrolled */}
          <button className="stat-card-btn" onClick={() => openModal("students")}>
            <span className="stat-icon"></span>
            <span className="stat-value">{studentCount}</span>
            <span className="stat-label">Students Enrolled</span>
            <span className="stat-hint">Click to view →</span>
          </button>
        </div>

        {/* ── Page header ── */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Teacher Dashboard</h1>
            <p className="page-subtitle">Welcome, <strong>{user?.name}</strong> — Manage exams and questions</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ Create Exam</button>
        </div>

        {/* Search bar */}
        {exams.length > 0 && (
          <div className="search-bar-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              type="text"
              placeholder="Search exams by title or subject..."
              value={examSearch}
              onChange={e => setExamSearch(e.target.value)}
            />
            {examSearch && (
              <button className="search-clear" onClick={() => setExamSearch('')}>×</button>
            )}
          </div>
        )}

        {/* ── Exams list ── */}
        {loading ? (
          <div style={{ color: "var(--text2)", textAlign: "center", padding: "40px" }}>Loading exams...</div>
        ) : exams.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"></span>
            <h3>No exams yet</h3>
            <p>Click "Create Exam" to get started.</p>
          </div>
        ) : (
          <div className="exams-list">
            {(() => {
              const filtered = exams.filter(e =>
                e.title?.toLowerCase().includes(examSearch.toLowerCase()) ||
                e.subject?.toLowerCase().includes(examSearch.toLowerCase())
              )
              if (filtered.length === 0)
                return <p className="search-no-results">No exams match "{examSearch}"</p>
              return filtered.map(exam => (
                <div key={exam.id} className="admin-exam-card">
                  <div className="admin-exam-info">
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
                      {exam.subject && <span className="badge badge-purple">{exam.subject}</span>}
                      <h3 className="admin-exam-title">{exam.title}</h3>
                      <span className={"badge " + typeColor[exam.questionType]}>{typeLabel[exam.questionType]}</span>
                      <span className="exam-code-badge">Code: {exam.examCode}</span>
                    </div>
                    <div className="admin-exam-meta">
                      <span>Duration: {exam.durationMinutes} min</span>
                      <span>Questions: {exam.questions?.length || 0}</span>
                      {exam.expiryDate && <span>Expires: {new Date(exam.expiryDate).toLocaleString()}</span>}
                    </div>
                  </div>
                  <div className="admin-exam-actions">
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate("/admin/exam/" + exam.id)}>Manage</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate("/admin/exam/" + exam.id + "/results")}>Results</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(exam.id)}>Delete</button>
                  </div>
                </div>
              ))
            })()}
          </div>
        )}
      </div>

      {/* ── Students Modal ── */}
      {modal === "students" && (
        <DetailModal title={`Students Enrolled (${studentCount})`} onClose={() => setModal(null)}>
          {studentsLoading ? (
            <div style={{ color: "var(--text2)", textAlign: "center", padding: 32 }}>Loading students...</div>
          ) : students.length === 0 ? (
            <div className="modal-empty">
              <span className="modal-empty-icon"></span>
              <p>No students enrolled yet.</p>
            </div>
          ) : (
            <div className="student-list">
              {students.map((s, i) => (
                <div key={s.id} className="student-row">
                  <div
                    className="student-avatar"
                    style={{ background: avatarColor(s.id) }}
                  >
                    {s.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="student-name">{s.name}</span>
                  <span className="student-num">#{i + 1}</span>
                </div>
              ))}
            </div>
          )}
        </DetailModal>
      )}

      {/* ── Questions Modal ── */}
      {modal === "questions" && (
        <DetailModal title={`Total Questions (${totalQuestions})`} onClose={() => setModal(null)}>
          {exams.length === 0 ? (
            <div className="modal-empty">
              <span className="modal-empty-icon"></span>
              <p>No exams or questions yet.</p>
            </div>
          ) : (
            exams.map(exam => (
              <div key={exam.id} className="exam-q-block">
                <div className="exam-q-header">
                  <span className="exam-q-title">
                    {exam.subject ? `${exam.subject} — ` : ""}{exam.title}
                  </span>
                  <span className="exam-q-count">{exam.questions?.length || 0} questions</span>
                </div>
                {exam.questions?.length > 0 ? (
                  exam.questions.map((q, i) => (
                    <div key={q.id} className="q-row">
                      <span className="q-num">{i + 1}</span>
                      <span className="q-text">{q.questionText}</span>
                      <span className="q-marks">{q.marks} {q.marks === 1 ? "mark" : "marks"}</span>
                    </div>
                  ))
                ) : (
                  <p className="no-questions">No questions added yet.</p>
                )}
              </div>
            ))
          )}
        </DetailModal>
      )}

      {/* ── Exams Modal ── */}
      {modal === "exams" && (
        <DetailModal title={`Your Exams (${exams.length})`} onClose={() => setModal(null)}>
          {exams.length === 0 ? (
            <div className="modal-empty">
              <span className="modal-empty-icon"></span>
              <p>No exams created yet.</p>
            </div>
          ) : (
            <div className="modal-exam-list">
              {exams.map((exam, i) => (
                <div key={exam.id} className="modal-exam-row">
                  <span className="modal-exam-num">{i + 1}</span>
                  <div className="modal-exam-info">
                    <div className="modal-exam-name">{exam.title}</div>
                    <div className="modal-exam-meta">
                      {exam.subject && <span>{exam.subject}</span>}
                      <span> {exam.durationMinutes}-min</span>
                      <span> {exam.questions?.length || 0} questions</span>
                      <span>Code: {exam.examCode}</span>
                    </div>
                  </div>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => { setModal(null); navigate("/admin/exam/" + exam.id); }}
                  >
                    Manage
                  </button>
                </div>
              ))}
            </div>
          )}
        </DetailModal>
      )}

      {/* ── Create Exam Modal ── */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal-card fade-in" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Create New Exam</h2>
            <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="form-group">
                <label>Subject</label>
                <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Exam Title</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Question Type</label>
                <select value={form.questionType} onChange={e => setForm({ ...form, questionType: e.target.value })}>
                  {QUESTION_TYPES.map(t => <option key={t} value={t}>{typeLabel[t]}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Duration (minutes)</label>
                <input type="number" min={1} value={form.durationMinutes} onChange={e => setForm({ ...form, durationMinutes: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Exam Code <span style={{ color: "var(--text3)", fontWeight: "normal" }}>(students use this to join)</span></label>
                <input value={form.examCode} onChange={e => setForm({ ...form, examCode: e.target.value.toUpperCase() })} style={{ letterSpacing: 2, fontWeight: 700 }} maxLength={10} required />
              </div>
              <div className="form-group">
                <label>Expiry Date & Time</label>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <input type="date" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })} required style={{ flex: 2 }} />
                  <select value={form.expiryHour} onChange={e => setForm({ ...form, expiryHour: e.target.value })} style={{ flex: 1 }}>
                    {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")).map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                  <select value={form.expiryMinute} onChange={e => setForm({ ...form, expiryMinute: e.target.value })} style={{ flex: 1 }}>
                    {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <select value={form.expiryAmPm} onChange={e => setForm({ ...form, expiryAmPm: e.target.value })} style={{ flex: 1 }}>
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>
              {error && <div className="error-msg">{error}</div>}
              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={creating}>
                  {creating ? "Creating..." : "Create Exam"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
