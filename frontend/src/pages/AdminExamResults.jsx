import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getExamResults,
  allowRetake,
  getSubmissionDetail,
} from "../services/api";
import Navbar from "../components/Navbar";
import "./Results.css";
import "./Dashboard.css";

const gradeColor = (g) => {
  if (g === "A+" || g === "A") return "badge-green";
  if (g === "B") return "badge-cyan";
  if (g === "C") return "badge-amber";
  return "badge-red";
};

// ── Review Modal ──────────────────────────────────────────────────────────────
function ReviewModal({ submissionId, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSubmissionDetail(submissionId)
      .then((res) => {
        setDetail(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [submissionId]);

  return (
    <div className="review-overlay" onClick={onClose}>
      <div className="review-modal" onClick={(e) => e.stopPropagation()}>
        <div className="review-modal-header">
          <div>
            <h2>
              {detail
                ? `${detail.studentName} — ${detail.examTitle}`
                : "Loading..."}
            </h2>
            {detail && (
              <div className="review-summary">
                <span>
                  Score:{" "}
                  <strong>
                    {detail.score}/{detail.totalMarks}
                  </strong>
                </span>
                <span>
                  Percentage: <strong>{detail.percentage}</strong>
                </span>
                <span>
                  Grade: <strong>{detail.grade}</strong>
                </span>
              </div>
            )}
          </div>
          <button className="review-close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="review-modal-body">
          {loading ? (
            <div
              style={{
                color: "var(--text2)",
                textAlign: "center",
                padding: 32,
              }}
            >
              Loading review...
            </div>
          ) : !detail ? (
            <div
              style={{
                color: "var(--text2)",
                textAlign: "center",
                padding: 32,
              }}
            >
              Failed to load.
            </div>
          ) : (
            detail.questions.map((q, i) => (
              <QuestionReviewCard key={q.questionId} q={q} index={i} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ── Single question review card ───────────────────────────────────────────────
function QuestionReviewCard({ q, index }) {
  const skipped = !q.studentAnswer || q.studentAnswer === "";
  const status = skipped ? "skipped" : q.correct ? "correct" : "wrong";
  const qt = q.questionType || "MCQ";

  return (
    <div className={`rq-card ${status}`}>
      <div className="rq-header">
        <span className="rq-num">{index + 1}</span>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "var(--text)",
            flex: 1,
          }}
        >
          {status === "correct"
            ? "Correct"
            : status === "wrong"
              ? "Wrong"
              : "Not Answered"}
        </span>
        <span className="rq-marks-badge">
          {q.marksAwarded}/{q.marks} marks
        </span>
        <span className="rq-status-icon">
          {status === "correct" ? "" : status === "wrong" ? "" : ""}
        </span>
      </div>
      <div className="rq-body">
        <p className="rq-question-text">{q.questionText}</p>

        {qt === "MCQ" && (
          <div className="rq-options">
            {["A", "B", "C", "D"].map((opt) => {
              const val = q[`option${opt}`];
              if (!val) return null;
              const isCorrect = q.correctAnswer === opt;
              const isStudentPick = q.studentAnswer === opt;
              const cls = isCorrect
                ? "opt-correct"
                : isStudentPick && !q.correct
                  ? "opt-student-wrong"
                  : "";
              return (
                <div key={opt} className={`rq-option ${cls}`}>
                  <span className="rq-opt-letter">{opt}</span>
                  <span>{val}</span>
                  {isCorrect && (
                    <span style={{ marginLeft: "auto", fontSize: 12 }}>
                      {" "}
                      Correct
                    </span>
                  )}
                  {isStudentPick && !isCorrect && (
                    <span style={{ marginLeft: "auto", fontSize: 12 }}>
                      {" "}
                      Student's answer
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {(qt === "TRUE_FALSE" || qt === "SHORT_ANSWER") && (
          <div className="rq-answer-row">
            <span>
              <span className="rq-answer-label">Correct answer: </span>
              <span className="rq-answer-val correct-val">
                {q.correctAnswer}
              </span>
            </span>
            <span>
              <span className="rq-answer-label">Student's answer: </span>
              {skipped ? (
                <span className="rq-answer-val skipped-val">Not answered</span>
              ) : (
                <span
                  className={`rq-answer-val ${q.correct ? "correct-val" : "wrong-val"}`}
                >
                  {q.studentAnswer}
                </span>
              )}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main AdminExamResults page ────────────────────────────────────────────────
export default function AdminExamResults() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [reviewId, setReviewId] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getExamResults(examId)
      .then((res) => {
        setResults(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data || "Failed to load results.");
        setLoading(false);
      });
  }, [examId]);

  const handleAllowRetake = async (submissionId) => {
    try {
      await allowRetake(submissionId);
      setResults((prev) =>
        prev.map((r) =>
          r.submissionId === submissionId ? { ...r, retakeAllowed: true } : r,
        ),
      );
    } catch (err) {
      alert(err.response?.data || "Failed to allow retake.");
    }
  };

  const avg = results.length
    ? (
        results.reduce((a, r) => a + parseFloat(r.percentage), 0) /
        results.length
      ).toFixed(1)
    : 0;

  const sorted = [...results]
    .filter(r =>
      (r.studentName || r.studentEmail || '').toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) =>
      sortOrder === "desc" ? b.score - a.score : a.score - b.score
    );

  return (
    <div className="page">
      <Navbar />
      <div className="page-content fade-in">
        <div className="page-header">
          <div>
            <button
              className="btn btn-secondary btn-sm"
              style={{ marginBottom: 8 }}
              onClick={() => navigate("/admin")}
            >
              ← Back
            </button>
            <h1 className="page-title">Exam Results</h1>
            <p className="page-subtitle">
              Click a student's name to review their answers
            </p>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
          >
            {sortOrder === "desc" ? "▼ High to Low" : "▲ Low to High"}
          </button>
        </div>

        {/* Search bar */}
        {results.length > 0 && (
          <div className="search-bar-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              type="text"
              placeholder="Search by student name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')}>×</button>
            )}
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="stats-row" style={{ marginBottom: 24 }}>
            <div className="stat-card">
              <span className="stat-label">Submissions</span>
              <span className="stat-value">{results.length}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Average Score</span>
              <span className="stat-value">{avg}%</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Highest Score</span>
              <span className="stat-value">
                {Math.max(...results.map((r) => r.score))}/
                {results[0]?.totalMarks}
              </span>
            </div>
          </div>
        )}

        {error && <div className="error-msg">{error}</div>}

        {loading ? (
          <div
            style={{
              color: "var(--text2)",
              textAlign: "center",
              padding: "40px",
            }}
          >
            Loading results...
          </div>
        ) : results.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📊</span>
            <h3>No submissions yet</h3>
            <p>No students have attempted this exam yet.</p>
          </div>
        ) : (
          <div className="results-list">
            {(() => {
              if (sorted.length === 0)
                return <p className="search-no-results">No students match "{search}"</p>
              return sorted.map((r, i) => (
              <div key={r.submissionId} className="result-card">
                <div className="rc-info">
                  <h3 className="rc-title">
                    <button
                      onClick={() => setReviewId(r.submissionId)}
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        font: "inherit",
                        fontWeight: 700,
                        fontSize: 17,
                        color: "var(--accent1)",
                        cursor: "pointer",
                        textDecoration: "underline",
                        textUnderlineOffset: 3,
                      }}
                    >
                      #{i + 1} — {r.studentName || r.studentEmail}
                    </button>
                    {r.retaken && (
                      <span
                        className="badge badge-amber"
                        style={{ marginLeft: 8, fontSize: 11 }}
                      >
                        R
                      </span>
                    )}
                  </h3>
                  <p className="rc-date">
                    {new Date(r.submittedAt).toLocaleString()}
                  </p>
                  <p className="result-card-hint">
                    Click name to review answers →
                  </p>
                </div>
                <div className="rc-stats">
                  <span>
                    {r.score}/{r.totalMarks} marks
                  </span>
                  <span>{r.percentage}</span>
                  <span className={`badge ${gradeColor(r.grade)}`}>
                    {r.grade}
                  </span>
                  {!r.retaken && !r.retakeAllowed && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleAllowRetake(r.submissionId)}
                    >
                      Retake
                    </button>
                  )}
                  {r.retakeAllowed && !r.retaken && (
                    <span style={{ fontSize: 12, color: "var(--text2)" }}>
                      Retake pending...
                    </span>
                  )}
                </div>
              </div>
              ))
            })()}
          </div>
        )}
      </div>

      {reviewId && (
        <ReviewModal
          submissionId={reviewId}
          onClose={() => setReviewId(null)}
        />
      )}
    </div>
  );
}
