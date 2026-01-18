import axios from 'axios'

const API_URL = 'http://localhost:3000/api' // Adapte selon le backend

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Intercepteur pour ajouter le token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default {
  // Auth
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  
  // Trajets
  getTrajets: () => api.get('/trajets'),
  getTrajetById: (id) => api.get(`/trajets/${id}`),
  createTrajet: (trajet) => api.post('/trajets', trajet),
  updateTrajet: (id, trajet) => api.put(`/trajets/${id}`, trajet),
  deleteTrajet: (id) => api.delete(`/trajets/${id}`),
  
  // Réservations
  reserverPlace: (trajetId) => api.post(`/trajets/${trajetId}/reserver`),
  annulerReservation: (reservationId) => api.delete(`/reservations/${reservationId}`),
  
  // Profil
  getMesTrajets: () => api.get('/trajets/mes-trajets'),
  getMesReservations: () => api.get('/reservations/mes-reservations')
}