import { useNavigate } from 'react-router-dom'
import { Code2, Shield, Zap, Github } from 'lucide-react'
import RepoUploader from '@/components/RepoUploader'
import GitHubAuthButton from '@/components/GitHubAuthButton'
import { startReview } from '@/api/reviewApi'

export default function Home() {
  const navigate = useNavigate()

  const handleRepoUploaded = async (repoId: string) => {
    try {
      const { review_id } = await startReview(repoId)
      navigate(`/review/${review_id}`)
    } catch (error) {
      console.error('Failed to start review:', error)
      throw error
    }
  }

  const features = [
    {
      icon: <Code2 className="h-5 w-5" />,
      title: 'Bug Hunter',
      description: 'Sniffs out logic fails, weird edge cases, and messy code before prod explodes.'
    },
    {
      icon: <Shield className="h-5 w-5" />,
      title: 'Security Check',
      description: 'Catches leaked keys, SQL injection, and sketchy patterns trying to wreck your app.'
    },
    {
      icon: <Zap className="h-5 w-5" />,
      title: 'Speed Boost',
      description: 'Spots slow loops and bottlenecks so your app runs smooth instead of lagging.'
    }
  ]

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-background">
      <div className="w-full px-6 pt-5 flex justify-end relative z-20">
        <GitHubAuthButton compact />
      </div>
      <main className="flex-grow flex items-center justify-center relative z-10 py-14">
        <div className="container mx-auto px-6 max-w-6xl">
          {/* Hero Section */}
          <div className="text-center mb-16 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-sm bg-secondary/50 border border-border/50 text-muted-foreground text-[10px] font-bold tracking-[0.2em] uppercase mb-10 shadow-sm transition-all hover:border-accent/30">
              <Github className="h-3.5 w-3.5" />
              <span>AI Code Squad • Fast & Free</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-serif mb-8 tracking-tighter leading-[1.1] text-foreground">
              Code <span className="text-accent italic">Reviewer</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-sans font-light leading-relaxed tracking-wide mb-12">
              Drop a GitHub repo and let our AI agents catch bugs, security leaks, and slow code — zero judgment, instant fixes.
            </p>

            {/* Upload Section */}
            <div className="max-w-xl mx-auto relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-accent/10 to-transparent rounded-sm blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
              <div className="relative bg-card/40 backdrop-blur-sm border border-border/50 p-1 shadow-premium">
                <RepoUploader onRepoUploaded={handleRepoUploaded} />
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 border-t border-border/40 pt-16">
            {features.map((feature, idx) => (
              <div 
                key={idx} 
                className="group p-6 rounded-sm border border-transparent hover:border-border/60 hover:bg-secondary/20 transition-all duration-500 animate-fade-in"
                style={{ animationDelay: `${(idx + 1) * 200}ms` }}
              >
                <div className="w-10 h-10 rounded-sm bg-secondary flex items-center justify-center mb-6 text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all duration-500 shadow-sm">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-serif font-bold mb-3 tracking-tight group-hover:text-accent transition-colors">{feature.title}</h3>
                <p className="text-sm text-muted-foreground font-light leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Subtle bottom gradient */}
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent opacity-50"></div>
    </div>
  )
}
