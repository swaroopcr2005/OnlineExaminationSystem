import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const COLORS = [
  ["#7c3aed", "#a78bfa"],
  ["#0891b2", "#67e8f9"],
  ["#059669", "#6ee7b7"],
  ["#d97706", "#fcd34d"],
  ["#dc2626", "#fca5a5"],
  ["#7c3aed", "#c4b5fd"],
  ["#0284c7", "#7dd3fc"],
  ["#db2777", "#f9a8d4"],
  ["#65a30d", "#bef264"],
  ["#9333ea", "#d8b4fe"],
];

function getAvatarColor(name) {
  if (!name) return COLORS[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++)
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const [fromColor, toColor] = getAvatarColor(user?.name);

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="nav-logo-icon"></span>
        <span className="nav-logo-text">ExamFlow</span>
      </div>
      <div className="nav-links">
        {user?.role === "USER" && (
          <>
            <Link to="/dashboard" className="nav-link">
              Dashboard
            </Link>
            <Link to="/results" className="nav-link">
              My Results
            </Link>
          </>
        )}
        {user?.role === "ADMIN" && (
          <>
            <Link to="/admin" className="nav-link">
              Dashboard
            </Link>
          </>
        )}
      </div>
      <div className="nav-right">
        <span className="nav-email">{user?.email}</span>
        <div className="nav-avatar-group">
          <div
            className="nav-avatar"
            style={{
              background: `linear-gradient(135deg, ${fromColor}, ${toColor})`,
            }}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="nav-user-badge">
            {user?.name && <span className="nav-name">{user.name}</span>}
            <span
              className="badge"
              style={{
                background: `linear-gradient(135deg, ${fromColor}33, ${toColor}33)`,
                color: toColor,
                border: `1px solid ${fromColor}66`,
              }}
            >
              {user?.role === "ADMIN" ? "Teacher" : "Student"}{" "}
              {/* // Teacher = Admin */}
            </span>
          </div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
