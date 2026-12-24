import axios from 'axios'

/**
 * Shared HTTP boundary for future backend integration.
 * Feature api modules use this client; components and hooks never call axios directly.
 * For the demo, feature api modules use the in-memory repository until an API is available.
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeout: 20_000,
  headers: { Accept: 'application/json' },
})
