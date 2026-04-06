import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import StudentDashboard from './pages/StudentDashboard'
import AdminDashboard from './pages/AdminDashboard'
import TakeExam from './pages/TakeExam'
import Results from './pages/Results'
import ManageExam from './pages/ManageExam'
import AdminExamResults from './pages/AdminExamResults'

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'#9090b0'}}>Loading...</div>
  if (!user) return <Navigate to="/login" />
  if (role && user.role !== role) return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} /> : <Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<ProtectedRoute role="USER"><StudentDashboard /></ProtectedRoute>} />
      <Route path="/exam/:examId" element={<ProtectedRoute role="USER"><TakeExam /></ProtectedRoute>} />
      <Route path="/results" element={<ProtectedRoute role="USER"><Results /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/exam/:examId" element={<ProtectedRoute role="ADMIN"><ManageExam /></ProtectedRoute>} />
      <Route path="/admin/exam/:examId/results" element={<ProtectedRoute role="ADMIN"><AdminExamResults /></ProtectedRoute>} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
