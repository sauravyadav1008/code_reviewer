import { useEffect, useState } from 'react'
import { Github, Loader2, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  clearGitHubAuth,
  getStoredGitHubAuth,
  GITHUB_AUTH_EVENT,
  startGitHubOAuth,
} from '@/lib/githubAuth'
import type { GitHubAuthState } from '@/types/auth'

interface GitHubAuthButtonProps {
  compact?: boolean
  label?: string
  className?: string
}

export function useGitHubAuth(): GitHubAuthState | null {
  const [auth, setAuth] = useState<GitHubAuthState | null>(() => getStoredGitHubAuth())

  useEffect(() => {
    const sync = () => setAuth(getStoredGitHubAuth())
    window.addEventListener(GITHUB_AUTH_EVENT, sync)
    return () => window.removeEventListener(GITHUB_AUTH_EVENT, sync)
  }, [])

  return auth
}

export default function GitHubAuthButton({
  compact = false,
  label = 'Sign in with GitHub',
  className = '',
}: GitHubAuthButtonProps) {
  const auth = useGitHubAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async () => {
    setLoading(true)
    setError(null)
    try {
      await startGitHubOAuth(window.location.pathname)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start GitHub login')
      setLoading(false)
    }
  }

  if (auth) {
    return (
      <div className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-sm bg-secondary/70 border border-border/60 ${className}`}>
        {auth.user.avatar_url ? (
          <img
            src={auth.user.avatar_url}
            alt={auth.user.login}
            className="w-6 h-6 rounded-full border border-border/50"
          />
        ) : (
          <Github className="h-4 w-4 text-accent" />
        )}
        <span className="text-xs font-medium text-foreground">@{auth.user.login}</span>
        <button
          type="button"
          onClick={clearGitHubAuth}
          title="Sign out"
          className="text-muted-foreground hover:text-destructive transition-colors p-0.5"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    )
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <Button
        type="button"
        variant="outline"
        size={compact ? 'sm' : 'default'}
        onClick={handleLogin}
        disabled={loading}
        className={cn(
          'bg-secondary/70 text-foreground border-border/80 hover:bg-accent/15 hover:text-foreground hover:border-accent',
          className
        )}
      >
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Github className="mr-2 h-4 w-4" />
        )}
        {label}
      </Button>
      {error && <span className="text-[11px] text-destructive">{error}</span>}
    </div>
  )
}
