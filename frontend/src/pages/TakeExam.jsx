import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getExamById, getExamQuestions, submitExam } from "../services/api";
import Navbar from "../components/Navbar";
import "./TakeExam.css";

export default function TakeExam() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [current, setCurrent] = useState(0);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);
  const [violated, setViolated] = useState(false);

  useEffect(() => {
    Promise.all([getExamById(examId), getExamQuestions(examId)])
      .then(([e, q]) => {
        setExam(e.data);
        setQuestions(q.data);
        setTimeLeft(e.data.durationMinutes * 60);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [examId]);

  const handleSubmit = useCallback(
    async (auto = false) => {
      if (submitting) return;
      setSubmitting(true);
      try {
        const res = await submitExam(examId, { answers });
        navigate("/results", { state: { result: res.data, auto } });
      } catch (err) {
        setError(err.response?.data || "Submission failed.");
        setSubmitting(false);
      }
    },
    [answers, examId, navigate, submitting],
  );

  useEffect(() => {
    if (!started || timeLeft === null) return;
    if (timeLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const t = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, started, handleSubmit]);

  // Auto-fail if student switches tab or leaves page
  useEffect(() => {
    if (!started) return;
    const handleVisibility = () => {
      if (document.hidden) {
        setViolated(true);
        handleSubmit(true);
      }
    };
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
      handleSubmit(true);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [started, handleSubmit]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const timerColor =
    timeLeft < 60 ? "#ef4444" : timeLeft < 300 ? "#f59e0b" : "#10b981";

  const q = questions[current];
  const answered = Object.keys(answers).length;
  const progress = questions.length ? (answered / questions.length) * 100 : 0;

  if (loading)
    return (
      <div className="page">
        <Navbar />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flex: 1,
            color: "var(--text2)",
          }}
        >
          Loading exam...
        </div>
      </div>
    );

  if (!started)
    return (
      <div className="page">
        <Navbar />
        <div className="exam-intro fade-in">
          <div className="intro-card">
            {exam?.subject && (
              <span
                className="badge badge-purple"
                style={{ marginBottom: 8, display: "inline-block" }}
              >
                {exam.subject}
              </span>
            )}
            <h1>{exam?.title}</h1>
            <div className="intro-stats">
              <div className="intro-stat">
                <span className="is-val">{questions.length}</span>
                <span className="is-label">Questions</span>
              </div>
              <div className="intro-stat">
                <span className="is-val">{exam?.durationMinutes}</span>
                <span className="is-label">Minutes</span>
              </div>
              <div className="intro-stat">
                <span className="is-val">
                  {(() => {
                    const types = [...new Set(questions.map(q => q.questionType || exam?.questionType))];
                    if (types.length > 1) return "Mixed";
                    return (types[0] || "").replace("SHORT_ANSWER", "One Word").replace("_", " ");
                  })()}
                </span>
                <span className="is-label">Type</span>
              </div>
            </div>
            <ul className="intro-rules">
              <li>Timer starts when you click Begin</li>
              <li>You can navigate between questions</li>
              <li>Only one attempt allowed</li>
              <li>Auto-submits when time runs out</li>
              <li>Switching tabs or leaving will auto-fail the exam</li>
            </ul>
            <button
              className="btn btn-primary"
              style={{ width: "100%", padding: "16px", fontSize: "17px" }}
              onClick={() => setStarted(true)}
            >
              Begin Exam →
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="page">
      <Navbar />
      <div className="exam-layout fade-in">
        {violated && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              zIndex: 999,
              background: "#ef4444",
              color: "#fff",
              textAlign: "center",
              padding: "10px",
              fontWeight: 700,
            }}
          >
            Tab switch detected — your exam is being submitted as failed.
          </div>
        )}
        {/* Sidebar */}
        <aside className="exam-sidebar">
          <div className="timer-box" style={{ borderColor: timerColor }}>
            <div className="timer-label">Time Remaining</div>
            <div className="timer-value" style={{ color: timerColor }}>
              {formatTime(timeLeft)}
            </div>
          </div>

          <div className="progress-box">
            <div className="progress-label">
              Progress{" "}
              <span>
                {answered}/{questions.length}
              </span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="q-nav-grid">
            {questions.map((q, i) => (
              <button
                key={q.id}
                className={`q-nav-btn ${i === current ? "active" : ""} ${answers[q.id] ? "answered" : ""}`}
                onClick={() => setCurrent(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <button
            className="btn btn-primary"
            style={{ width: "100%" }}
            onClick={() => handleSubmit(false)}
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Exam"}
          </button>
        </aside>

        {/* Question Area */}
        <main className="exam-main">
          {q && (
            <div className="question-card fade-in" key={q.id}>
              <div className="q-header">
                <span className="q-number">
                  Question {current + 1} of {questions.length}
                </span>
                <span className="q-marks">
                  {q.marks} {q.marks === 1 ? "mark" : "marks"}
                </span>
              </div>
              <h2 className="q-text">{q.questionText}</h2>

              {/* Resolve this question's type, fall back to exam-level type for old questions */}
              {(() => {
                const qt = q.questionType || exam.questionType;
                return (
                  <>
                    {/* MCQ */}
                    {qt === "MCQ" && (
                      <div className="options-list">
                        {["A", "B", "C", "D"].map((opt) => {
                          const val = q[`option${opt}`];
                          if (!val) return null;
                          return (
                            <label
                              key={opt}
                              className={`option-label ${answers[q.id] === opt ? "selected" : ""}`}
                            >
                              <input
                                type="radio"
                                name={`q${q.id}`}
                                value={opt}
                                checked={answers[q.id] === opt}
                                onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                              />
                              <span className="option-letter">{opt}</span>
                              <span className="option-text">{val}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {/* TRUE_FALSE */}
                    {qt === "TRUE_FALSE" && (
                      <div className="tf-options">
                        {["TRUE", "FALSE"].map((opt) => (
                          <label
                            key={opt}
                            className={`tf-label ${answers[q.id] === opt ? "selected" : ""}`}
                          >
                            <input
                              type="radio"
                              name={`q${q.id}`}
                              value={opt}
                              checked={answers[q.id] === opt}
                              onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                            />
                            <span>{opt === "TRUE" ? "True" : "False"}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    {/* SHORT_ANSWER */}
                    {qt === "SHORT_ANSWER" && (
                      <input
                        className="sa-input"
                        placeholder="one word answer only!!"
                        maxLength={20}
                        value={answers[q.id] || ""}
                        onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                      />
                    )}
                  </>
                );
              })()}

              {error && <div className="error-msg">{error}</div>}

              <div className="q-nav-btns">
                <button
                  className="btn btn-secondary"
                  disabled={current === 0}
                  onClick={() => setCurrent((c) => c - 1)}
                >
                  ← Previous
                </button>
                <button
                  className="btn btn-primary"
                  disabled={current === questions.length - 1}
                  onClick={() => setCurrent((c) => c + 1)}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
