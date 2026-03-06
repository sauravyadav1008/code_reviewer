import SeverityBadge from './SeverityBadge'
import type { ReviewFinding } from '@/types/review'
import { MessageSquare, Lightbulb, Code } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion'

interface AgentCommentsProps {
  findings: ReviewFinding[]
  onFindingClick?: (finding: ReviewFinding) => void
  selectedFindingIds?: string[]
  onToggleFinding?: (findingId: string) => void
}

export default function AgentComments({ 
  findings, 
  onFindingClick,
  selectedFindingIds = [],
  onToggleFinding
}: AgentCommentsProps) {
  const groupedFindings = findings.reduce((acc, finding) => {
    const category = finding.category || 'General'
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(finding)
    return acc
  }, {} as Record<string, ReviewFinding[]>)

  if (findings.length === 0) {
    return (
      <div className="text-center py-24 bg-card rounded-sm border border-dashed border-border/60">
        <div className="w-16 h-16 rounded-full bg-accent/5 flex items-center justify-center text-accent mx-auto mb-6">
          <MessageSquare className="h-6 w-6 stroke-[1.5px]" />
        </div>
        <h3 className="text-xl font-serif font-bold mb-2">Pristine Architecture</h3>
        <p className="text-muted-foreground font-sans font-light max-w-xs mx-auto text-sm">
          Our analysis has concluded with no observations. The integrity of this codebase is exceptional.
        </p>
      </div>
    )
  }

  return (
    <Accordion type="multiple" className="w-full space-y-6">
      {Object.entries(groupedFindings).map(([category, categoryFindings]) => (
        <AccordionItem key={category} value={category} className="border-none">
          <AccordionTrigger className="hover:no-underline py-2 group">
            <div className="flex items-center gap-4 w-full pr-4">
              <h4 className="text-[10px] font-bold tracking-[0.2em] text-muted-foreground group-hover:text-accent transition-colors">{category}</h4>
              <div className="h-[1px] flex-grow bg-border/40"></div>
              <span className="text-[10px] font-bold text-muted-foreground/60 tracking-widest uppercase">{categoryFindings.length} findings</span>
            </div>
          </AccordionTrigger>
          
          <AccordionContent className="pt-6 pb-2">
            <div className="grid gap-6">
              {categoryFindings.map((finding) => {
                const getAgentColor = (name: string) => {
                  const lowerName = name.toLowerCase()
                  if (lowerName.includes('security')) return 'border-l-red-500/50'
                  if (lowerName.includes('optimization') || lowerName.includes('performance')) return 'border-l-accent'
                  return 'border-l-primary/30'
                }

                return (
                  <div
                    key={finding.id}
                    className={`group relative bg-card border border-border/40 border-l-2 ${getAgentColor(finding.agent_name)} rounded-sm overflow-hidden shadow-sm hover:shadow-premium hover:border-accent/30 transition-all duration-500 cursor-pointer ${selectedFindingIds.includes(finding.id) ? 'ring-1 ring-accent/20 bg-accent/[0.02]' : ''}`}
                    onClick={() => onFindingClick?.(finding)}
                  >
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-6 mb-6">
                      <div className="flex items-center gap-3 mt-1.5" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedFindingIds.includes(finding.id)}
                          onChange={() => onToggleFinding?.(finding.id)}
                          className="w-3.5 h-3.5 rounded-sm border-border bg-background text-accent focus:ring-accent/20 cursor-pointer transition-all"
                        />
                      </div>
                      <div className="flex-grow space-y-2">
                        <div className="flex items-center gap-4">
                          <SeverityBadge severity={finding.severity} />
                          <h5 className="font-serif font-bold text-xl leading-snug text-foreground group-hover:text-accent transition-colors">
                            {finding.title}
                          </h5>
                        </div>
                        <div className="flex items-center gap-2 text-[9px] text-muted-foreground font-bold tracking-[0.1em] uppercase bg-secondary/40 px-2 py-0.5 rounded-sm w-fit">
                          <Code className="h-3 w-3 opacity-60" />
                          <span>{finding.file_path.split('/').pop()}</span>
                          <span className="opacity-40">L{finding.start_line}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-muted-foreground leading-relaxed text-[15px] font-light mb-6 font-sans">
                      {finding.description}
                    </p>
                    
                    {(finding.suggestion || finding.code_snippet) && (
                      <div className="space-y-6 pt-6 border-t border-border/40">
                        {finding.suggestion && (
                          <div className="flex gap-4 bg-accent/[0.03] p-5 rounded-sm border border-accent/10">
                            <Lightbulb className="h-5 w-5 text-accent flex-shrink-0 stroke-[1.5px]" />
                            <div className="space-y-1.5">
                              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-accent">Strategic Recommendation</p>
                              <p className="text-sm text-foreground/80 leading-relaxed font-sans font-light italic">
                                "{finding.suggestion}"
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {finding.code_snippet && (
                          <div className="space-y-2">
                            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 px-1">Implementation Context</p>
                            <pre className="text-xs bg-[#0a0a0b] text-gray-400 p-5 rounded-sm overflow-x-auto font-mono leading-relaxed border border-white/5 shadow-inner">
                              <code>{finding.code_snippet}</code>
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )})}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
