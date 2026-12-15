import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Github, Loader2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { exchangeGitHubCode } from '@/api/reviewApi'
import { consumeReturnPath, saveGitHubAuth, verifyAndConsumeOAuthState } from '@/lib/githubAuth'

export default function GitHubCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const handledRef = useRef(false)

  useEffect(() => {
    if (handledRef.current) return
    handledRef.current = true

    const oauthError = searchParams.get('error')
    if (oauthError) {
      setError(searchParams.get('error_description') || oauthError)
      return
    }

    const code = searchParams.get('code')
    const state = searchParams.get('state')

    if (!code) {
      setError('Missing GitHub authorization code.')
      return
    }

    if (!verifyAndConsumeOAuthState(state)) {
      setError('Invalid OAuth state. Please try signing in again.')
      return
    }

    const finishLogin = async () => {
      try {
        const redirectUri = `${window.location.origin}/auth/callback`
        const data = await exchangeGitHubCode(code, redirectUri)
        saveGitHubAuth({ token: data.access_token, user: data.user })
        const returnPath = consumeReturnPath()
        navigate(returnPath, { replace: true })
      } catch (err: unknown) {
        const detail =
          (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
          (err instanceof Error ? err.message : 'GitHub login failed')
        setError(detail)
      }
    }

    void finishLogin()
  }, [navigate, searchParams])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <Card className="max-w-md w-full border-destructive/20 shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center text-destructive mb-3">
              <AlertCircle className="h-7 w-7" />
            </div>
            <CardTitle className="font-serif text-2xl">GitHub Login Failed</CardTitle>
            <CardDescription className="pt-2 text-sm">{error}</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Link to="/">
              <Button variant="outline">Back to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="text-center space-y-4">
        <div className="mx-auto w-16 h-16 rounded-sm bg-card border border-border/50 flex items-center justify-center shadow-premium">
          <Github className="h-7 w-7 text-accent" />
        </div>
        <div className="flex items-center justify-center gap-2 text-muted-foreground font-sans">
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          <span>Finishing GitHub sign-in...</span>
        </div>
      </div>
    </div>
  )
}
