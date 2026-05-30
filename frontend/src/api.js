import { clearToken, getToken } from './auth'

const BASE = '/api'

function authHeaders(extra = {}) {
  const token = getToken()
  const headers = { ...extra }
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

function handleUnauthorized(res) {
  if (res.status === 401) {
    clearToken()
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }
}

async function fetchJSON(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: authHeaders(options.headers),
  })
  handleUnauthorized(res)
  if (!res.ok) {
    let msg = `API error: ${res.status}`
    try {
      const body = await res.json()
      if (typeof body.detail === 'string') msg = body.detail
    } catch { /* ignore */ }
    throw new Error(msg)
  }
  return res.json()
}

export async function login(username, password) {
  const res = await fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) {
    let msg = 'Invalid username or password'
    try {
      const body = await res.json()
      if (typeof body.detail === 'string') msg = body.detail
    } catch { /* ignore */ }
    throw new Error(msg)
  }
  return res.json()
}

export const getDashboard = () => fetchJSON('/dashboard')
export const getTickets = () => fetchJSON('/get-tickets')
export const getRouteStatus = () => fetchJSON('/route-status', { method: 'GET' })

export function createTicket(payload) {
  return fetchJSON('/create-ticket', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function routeIssue(payload) {
  return fetchJSON('/route-issue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function analyzeTranscript(transcript) {
  const res = await fetch(`${BASE}/analyze-transcript`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ transcript }),
  })
  handleUnauthorized(res)
  let body
  try {
    body = await res.json()
  } catch {
    throw new Error('Invalid server response')
  }
  if (!res.ok) {
    const detail = body.detail
    throw new Error(typeof detail === 'string' ? detail : `Analysis failed: ${res.status}`)
  }
  return body
}

export function uploadAudio(file, { onUploadProgress } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const form = new FormData()
    form.append('file', file)

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onUploadProgress) {
        onUploadProgress(Math.round((e.loaded / e.total) * 100))
      }
    })
    xhr.upload.addEventListener('loadend', () => {
      if (onUploadProgress) onUploadProgress(100)
    })

    xhr.addEventListener('load', () => {
      if (xhr.status === 401) {
        clearToken()
        window.location.href = '/login'
        reject(new Error('Unauthorized'))
        return
      }
      let body
      try {
        body = JSON.parse(xhr.responseText)
      } catch {
        reject(new Error('Invalid server response'))
        return
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body)
      } else {
        const detail = body.detail
        const msg = typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
            ? detail.map((d) => d.msg || d).join(', ')
            : `Upload failed: ${xhr.status}`
        reject(new Error(msg))
      }
    })

    xhr.addEventListener('error', () => reject(new Error('Network error')))
    xhr.open('POST', `${BASE}/upload-audio`)
    const token = getToken()
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.send(form)
  })
}
