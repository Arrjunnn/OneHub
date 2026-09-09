const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api'

type RequestOptions = RequestInit & { authenticated?: boolean }

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (options.authenticated) {
    const token = localStorage.getItem('onehub_access_token')
    if (token) headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    const details = Object.values(body).flat().join(' ')
    throw new Error(body.detail ?? (details || 'The request could not be completed.'))
  }
  return response.status === 204 ? (undefined as T) : response.json()
}

export type ApiService = {
  id: number
  slug: string
  name: string
  description: string
  category: string
  is_active: boolean
}

export type Booking = {
  id: number
  service: number
  service_name?: string
  scheduled_for: string
  status: string
  notes?: string
}

export async function getServices(search = '') {
  const suffix = search ? `?search=${encodeURIComponent(search)}` : ''
  return request<ApiService[] | { results: ApiService[] }>(`/catalog/services/${suffix}`)
}

export async function createBooking(service: number, scheduledFor: string, details: {
  full_name: string
  phone: string
  alternate_phone: string
  email: string
  payment_method: 'cash_on_delivery' | 'unavailable'
  notes?: string
}) {
  return request<Booking>('/catalog/bookings/', {
    method: 'POST',
    authenticated: true,
    body: JSON.stringify({ service, scheduled_for: scheduledFor, ...details }),
  })
}

export async function requestPasswordReset(email: string) {
  return request<{ detail: string }>('/auth/password-reset/', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function createReview(service: number, rating: number, comment: string) {
  return request('/catalog/reviews/', {
    method: 'POST',
    authenticated: true,
    body: JSON.stringify({ service, rating, comment }),
  })
}

export async function login(email: string, password: string) {
  const tokens = await request<{ access: string; refresh: string }>('/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  localStorage.setItem('onehub_access_token', tokens.access)
  localStorage.setItem('onehub_refresh_token', tokens.refresh)
  return tokens
}

export type CurrentUser = {
  id: number
  email: string
  first_name: string
  last_name: string
  phone: string
  avatar_data: string
  roles: string[]
}

export async function getCurrentUser() {
  return request<CurrentUser>('/auth/me/', { authenticated: true })
}

export async function updateCurrentUser(data: Partial<Pick<CurrentUser, 'first_name' | 'last_name' | 'phone' | 'avatar_data'>>) {
  return request<CurrentUser>('/auth/me/', {
    method: 'PATCH',
    authenticated: true,
    body: JSON.stringify(data),
  })
}

export async function registerAccount(data: {
  email: string
  password: string
  first_name: string
  last_name: string
  phone: string
  account_type: 'customer' | 'provider'
  business_name?: string
  business_address?: string
  city?: string
  experience?: number
  description?: string
}) {
  return request('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function logout() {
  localStorage.removeItem('onehub_access_token')
  localStorage.removeItem('onehub_refresh_token')
}
