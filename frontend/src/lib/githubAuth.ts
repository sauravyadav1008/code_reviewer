import type { GitHubAuthState } from '@/types/auth'

const AUTH_STORAGE_KEY = 'code_reviewer_gh_auth'
const OAUTH_STATE_KEY = 'code_reviewer_gh_oauth_state'
const OAUTH_RETURN_KEY = 'code_reviewer_gh_return_path'
export const GITHUB_AUTH_EVENT = 'github-auth-changed'

const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '')
export const API_BASE = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`

export function getStoredGitHubAuth(): GitHubAuthState | null {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as GitHubAuthState
    if (!parsed?.token || !parsed?.user?.login) return null
    return parsed
  } catch {
    return null
  }
}

export function saveGitHubAuth(auth: GitHubAuthState): void {
  sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
  window.dispatchEvent(new Event(GITHUB_AUTH_EVENT))
}

export function clearGitHubAuth(): void {
  sessionStorage.removeItem(AUTH_STORAGE_KEY)
  window.dispatchEvent(new Event(GITHUB_AUTH_EVENT))
}

export function verifyAndConsumeOAuthState(state: string | null): boolean {
  const expected = sessionStorage.getItem(OAUTH_STATE_KEY)
  sessionStorage.removeItem(OAUTH_STATE_KEY)
  return Boolean(expected && state && expected === state)
}

export function consumeReturnPath(): string {
  const path = sessionStorage.getItem(OAUTH_RETURN_KEY) || '/'
  sessionStorage.removeItem(OAUTH_RETURN_KEY)
  return path
}

export async function startGitHubOAuth(returnPath?: string): Promise<void> {
  let clientId = (import.meta.env.VITE_GITHUB_CLIENT_ID || '').trim()

  if (!clientId) {
    const resp = await fetch(`${API_BASE}/auth/github/config`)
    if (resp.ok) {
      const data = (await resp.json()) as { enabled: boolean; client_id: string }
      clientId = data.client_id || ''
    }
  }

  if (!clientId) {
    throw new Error('GitHub OAuth is not configured yet (missing Client ID).')
  }

  const state = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)
  sessionStorage.setItem(OAUTH_STATE_KEY, state)
  sessionStorage.setItem(OAUTH_RETURN_KEY, returnPath || window.location.pathname || '/')

  const redirectUri = `${window.location.origin}/auth/callback`
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'public_repo read:user user:email',
    state,
  })

  window.location.href = `https://github.com/login/oauth/authorize?${params.toString()}`
}
