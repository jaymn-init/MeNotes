import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
})

export function getCsrfToken() {
  return api.get('/csrf/')
}

export function loginUser({ name, password }) {
  return api.post('/login/', {name, password })
}

export function getCurrentSession() {
  return api.get('/session/')
}

export function getProfile() {
  return api.get('/profile/')
}

export function updateProfile({ name, email }) {
  return api.put('/profile/', { name, email })
}

export function updatePassword({ current_password, new_password }) {
  return api.post('/profile/', { current_password, new_password })
}

export function getNotes() {
  return api.get('/notes/')
}

export function createNote({ title, content }) {
  return api.post('/notes/', { title, content })
}

export function updateNote(id, { title, content }) {
  return api.put(`/notes/${id}/`, { title, content })
}

export function deleteNote(id) {
  return api.delete(`/notes/${id}/`)
}

export function requestSignupCode({ email, name }) {
  return api.post('/signup/request-code/', { email, name })
}

export function verifySignup({ email, code, name, password }) {
  return api.post('/signup/verify-code/', { email, code, name, password })
}
