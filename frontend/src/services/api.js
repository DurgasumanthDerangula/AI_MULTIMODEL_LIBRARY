import axios from 'axios'

const api = axios.create({
    baseURL: '/api',
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
})

// Auth
export const register = (data) => api.post('/auth/register', data)
export const login = (data) => api.post('/auth/login', data)
export const getMe = () => api.get('/auth/me')
export const updateProfile = (data) => api.put('/auth/update', data)
export const uploadAvatar = (formData) => api.post('/auth/upload-avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
})

// Emotion
export const analyzeEmotion = (formData) =>
    api.post('/emotion/analyze', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const getEmotionHistory = () => api.get('/emotion/history')

// NLP
export const analyzeReview = (text) => api.post('/nlp/analyze', { text })
export const getReviewHistory = () => api.get('/nlp/history')

// Recommendations
export const getRecommendations = (data) => api.post('/recommendations', data)
export const getQuickRecommendations = () => api.get('/recommendations/quick')

// Dashboard
export const getDashboardStats = () => api.get('/dashboard/stats')

// Voice
export const analyzeVoice = (formData) =>
    api.post('/voice/analyze', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const getVoiceHistory = () => api.get('/voice/history')
export const getReadingHistory = () => api.get('/history')
export const addReadingHistory = (data) => api.post('/history', data)
export const deleteReadingHistory = (id) => api.delete(`/history/${id}`)

export default api
