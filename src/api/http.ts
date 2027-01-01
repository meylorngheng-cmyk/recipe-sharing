
const API_BASE_URL = 'http://localhost:3001'

export async function http<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem('tasteit_access_token')

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    let message = `API request failed: ${response.status}`

    try {
      const errorData = await response.json()
      message = errorData.message || message
    } catch {
      // Keep the default error message.
    }

    throw new Error(
      Array.isArray(message) ? message.join(', ') : message,
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
