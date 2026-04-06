import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const register = data => api.post('/auth/register', data)
export const login = data => api.post('/auth/login', data)

export const getAllExams = () => api.get('/user/exams')
export const joinExamByCode = code => api.post('/user/exam/join', { examCode: code })
export const getExamQuestions = examId => api.get(`/user/exam/${examId}/questions`)
export const getExamById = examId => api.get(`/user/exam/${examId}`)
export const submitExam = (examId, data) => api.post(`/user/exam/${examId}/submit`, data)
export const getMyResults = () => api.get('/user/results')
export const getMySubmissionDetail = submissionId => api.get(`/user/results/${submissionId}/detail`)
export const getProfile = () => api.get('/user/profile')

export const createExam = data => api.post('/admin/exam', data)
export const getAdminExams = () => api.get('/admin/exams')
export const addQuestion = (examId, data) => api.post(`/admin/exam/${examId}/question`, data)
export const updateQuestion = (qId, data) => api.put(`/admin/question/${qId}`, data)
export const deleteQuestion = qId => api.delete(`/admin/question/${qId}`)
export const deleteExam = examId => api.delete(`/admin/exam/${examId}`)
export const getExamResults = examId => api.get(`/admin/exam/${examId}/results`)
export const allowRetake = submissionId => api.post(`/admin/submission/${submissionId}/allow-retake`)
export const getSubmissionDetail = submissionId => api.get(`/admin/submission/${submissionId}/detail`)
export const getAdminStats = () => api.get('/admin/stats')
export const getAdminStudents = () => api.get('/admin/students')

export default api
