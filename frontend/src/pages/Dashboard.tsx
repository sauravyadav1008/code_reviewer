import React from 'react';
import { Sidebar } from '../components/Sidebar';
import { TopNav } from '../components/TopNav';
import { ArrowUpRight, TrendingUp, Activity, Zap, Shield, Target, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: React.ElementType;
  color: string;
}

const KPICard: React.FC<KPICardProps> = ({ title, value, change, trend, icon: Icon, color }) => {
  return (
    <div className="group relative rounded-[28px] border border-white/20 glass premium-shadow p-7 transition-all duration-700 hover:scale-[1.03] hover:border-accent/30 overflow-hidden">
      <div className={cn("absolute -top-5 -right-5 w-32 h-32 blur-[60px] opacity-15 rounded-full transition-all duration-700 group-hover:opacity-30", color)} />
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
      
      <div className="flex items-center justify-between mb-8 relative">
        <div className={cn("p-4 rounded-2xl bg-white/5 border border-white/10 text-accent transition-all duration-700 group-hover:rotate-12 group-hover:scale-110 shadow-lg shadow-black/5", color.replace('bg-', 'text-'))}>
          <Icon className="w-7 h-7 stroke-[1.5px]" />
        </div>
        <div className={cn(
          "flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full border tracking-wider uppercase backdrop-blur-md",
          trend === 'up' ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/10" : "text-rose-500 border-rose-500/20 bg-rose-500/10"
        )}>
          {trend === 'up' ? <ArrowUpRight size={14} /> : <TrendingUp size={14} className="rotate-180" />}
          {change}
        </div>
      </div>
      
      <div className="relative">
        <p className="text-muted-foreground/50 text-xs font-bold tracking-[0.2em] uppercase mb-2">{title}</p>
        <h3 className="text-4xl font-serif font-medium tracking-tight text-foreground/90">{value}</h3>
      </div>
    </div>
  );
};

const Dashboard: React.FC = () => {
  return (
    <div className="min-h-screen text-foreground font-sans relative overflow-hidden">
      <div className="flex h-screen overflow-hidden relative z-10">
        <Sidebar />

        <div className="flex flex-1 flex-col overflow-hidden">
          <TopNav />

          <main className="flex-1 overflow-y-auto p-10 no-scrollbar">
            {/* Header Section */}
            <div className="flex items-center justify-between mb-12">
              <div>
                <h1 className="text-5xl font-serif tracking-tight mb-3 text-foreground/90">
                  Architecture Overview
                </h1>
                <p className="text-muted-foreground/60 font-light text-lg">Welcome back. Your systems are looking refined today.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-secondary overflow-hidden ring-1 ring-white/10 transition-transform hover:scale-110 hover:z-10">
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 789}`} alt="User" />
                    </div>
                  ))}
                </div>
                <button className="h-11 px-6 rounded-xl border border-white/10 glass hover:bg-white/10 text-sm font-light tracking-tight transition-all duration-500">
                  Manage Architecture Team
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 mb-10">
               <KPICard title="Critical Issues" value="12" change="-24%" trend="up" icon={Shield} color="bg-vibrant-pink" />
               <KPICard title="Code Coverage" value="94.2%" change="+1.8%" trend="up" icon={Target} color="bg-vibrant-emerald" />
               <KPICard title="Reviews Done" value="1,284" change="+12%" trend="up" icon={Activity} color="bg-vibrant-blue" />
               <KPICard title="Avg Complexity" value="4.2" change="-0.5" trend="up" icon={Zap} color="bg-accent" />
            </div>

            <div className="grid gap-8 lg:grid-cols-3 mb-10">
               {/* Main Chart Card */}
               <div className="lg:col-span-2 rounded-[32px] border border-white/20 glass premium-shadow p-8 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-vibrant-blue/5 pointer-events-none" />
                  <div className="flex items-center justify-between mb-10 relative">
                    <div>
                      <h3 className="text-2xl font-serif font-medium mb-1">Review Velocity</h3>
                      <p className="text-muted-foreground/50 text-sm font-light">Performance metrics over the last 12 months</p>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                      <button className="px-5 py-2 rounded-xl text-xs font-bold bg-accent text-white shadow-lg shadow-accent/20 transition-all">Monthly</button>
                      <button className="px-5 py-2 rounded-xl text-xs font-bold text-muted-foreground/40 hover:text-foreground transition-colors">Weekly</button>
                    </div>
                  </div>
                  <div className="h-[320px] w-full flex items-end justify-between gap-6 px-4 relative">
                     {[45, 60, 40, 70, 55, 85, 65, 90, 75, 95, 80, 100].map((height, i) => (
                       <div key={i} className="flex-1 group relative">
                         <div 
                          className="w-full rounded-t-2xl bg-gradient-to-t from-accent/20 via-accent/60 to-accent transition-all duration-700 group-hover:scale-y-110 group-hover:shadow-[0_0_30px_rgba(var(--accent),0.4)] relative z-10"
                          style={{ height: `${height}%` }}
                         />
                         <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-bold text-muted-foreground/30 uppercase tracking-[0.2em]">
                           {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}
                         </div>
                       </div>
                     ))}
                  </div>
               </div>

               {/* Activity Feed */}
               <div className="rounded-[32px] border border-white/20 glass premium-shadow p-8 overflow-hidden flex flex-col relative">
                  <div className="absolute inset-0 bg-gradient-to-b from-vibrant-pink/5 via-transparent to-transparent pointer-events-none" />
                  <h3 className="text-2xl font-serif font-medium mb-8 relative">System Activity</h3>
                  <div className="space-y-8 flex-1 overflow-y-auto no-scrollbar pr-2 relative">
                    {[
                      { user: 'Architecture Bot', action: 'completed systemic review', time: '2m ago', color: 'text-vibrant-blue', bg: 'bg-vibrant-blue/10', icon: Zap },
                      { user: 'Security Engine', action: 'vulnerability scan finished', time: '15m ago', color: 'text-vibrant-pink', bg: 'bg-vibrant-pink/10', icon: Shield },
                      { user: 'Felix Wong', action: 'approved architectural changes', time: '1h ago', color: 'text-accent', bg: 'bg-accent/10', icon: Target },
                      { user: 'System Health', action: 'redundancy check passed', time: '3h ago', color: 'text-vibrant-emerald', bg: 'bg-vibrant-emerald/10', icon: Activity },
                    ].map((item, i) => (
                      <div key={i} className="flex items-start gap-6 group">
                        <div className={cn("mt-1 w-12 h-12 rounded-2xl border border-white/10 flex items-center justify-center shrink-0 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-lg", item.bg, item.color)}>
                           <item.icon size={18} className="stroke-[2px]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-foreground/90 truncate group-hover:text-accent transition-colors">{item.user}</p>
                          <p className="text-xs text-muted-foreground/60 font-medium mb-2">{item.action}</p>
                          <span className="text-[10px] font-bold text-muted-foreground/20 uppercase tracking-[0.2em]">{item.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="mt-10 w-full py-5 rounded-2xl border border-white/10 bg-white/5 hover:bg-accent hover:text-white hover:border-accent text-[10px] font-bold tracking-[0.3em] uppercase transition-all duration-500 shadow-xl relative z-10">
                    Audit All Activity
                  </button>
               </div>
            </div>

            {/* Table Section */}
            <div className="rounded-[32px] border border-white/20 glass premium-shadow overflow-hidden relative">
               <div className="absolute inset-0 bg-gradient-to-r from-accent/[0.02] to-transparent pointer-events-none" />
               <div className="p-10 border-b border-white/10 flex items-center justify-between relative">
                  <h3 className="text-2xl font-serif font-medium">Active Review Pipelines</h3>
                  <div className="flex items-center gap-6">
                    <div className="relative group">
                       <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/30 group-focus-within:text-accent transition-colors" />
                       <input 
                        type="text" 
                        placeholder="Filter pipelines..." 
                        className="pl-12 pr-6 h-12 w-80 rounded-2xl bg-white/5 border border-white/10 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all duration-500"
                       />
                    </div>
                  </div>
               </div>
               <div className="overflow-x-auto relative">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.02]">
                        <th className="px-10 py-6 text-[10px] font-bold text-muted-foreground/40 uppercase tracking-[0.3em]">Repository</th>
                        <th className="px-10 py-6 text-[10px] font-bold text-muted-foreground/40 uppercase tracking-[0.3em]">Status</th>
                        <th className="px-10 py-6 text-[10px] font-bold text-muted-foreground/40 uppercase tracking-[0.3em]">Commit Hash</th>
                        <th className="px-10 py-6 text-[10px] font-bold text-muted-foreground/40 uppercase tracking-[0.3em]">Health</th>
                        <th className="px-10 py-6 text-[10px] font-bold text-muted-foreground/40 uppercase tracking-[0.3em] text-right">Insight</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {[
                        { name: 'nebula-api-v2', status: 'Refined', commit: '7a2d1f4', health: 98, color: 'text-vibrant-emerald', bg: 'bg-vibrant-emerald' },
                        { name: 'titan-core-ui', status: 'Analyzing', commit: '2c8e9a1', health: 85, color: 'text-accent', bg: 'bg-accent' },
                        { name: 'project-quantum', status: 'Reviewing', commit: '5f3b2c0', health: 92, color: 'text-vibrant-indigo', bg: 'bg-vibrant-indigo' },
                        { name: 'legacy-adapter', status: 'Issues Found', commit: '1d4a9e2', health: 42, color: 'text-vibrant-pink', bg: 'bg-vibrant-pink' },
                      ].map((project, i) => (
                        <tr key={i} className="group hover:bg-white/[0.03] transition-colors cursor-pointer">
                          <td className="px-10 py-8">
                            <div className="flex items-center gap-5">
                               <div className={cn("w-14 h-14 rounded-2xl border border-white/10 flex items-center justify-center font-serif text-2xl text-white/90 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-xl", project.bg)}>
                                 {project.name.charAt(0).toUpperCase()}
                               </div>
                               <span className="font-bold text-foreground/90 group-hover:text-accent transition-colors text-lg">{project.name}</span>
                            </div>
                          </td>
                          <td className="px-10 py-8">
                             <div className={cn("flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border w-fit", project.color, project.color.replace('text-', 'border-') + '/20', project.color.replace('text-', 'bg-') + '/10')}>
                               <div className={cn("w-2 h-2 rounded-full animate-pulse", project.bg)} />
                               {project.status}
                             </div>
                          </td>
                          <td className="px-10 py-8">
                             <span className="text-xs font-mono font-bold text-muted-foreground/40 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                               {project.commit}
                             </span>
                          </td>
                          <td className="px-10 py-8">
                             <div className="w-48 h-2 rounded-full bg-white/5 overflow-hidden border border-white/5">
                               <div 
                                className={cn("h-full transition-all duration-1000", project.bg)} 
                                style={{ width: `${project.health}%` }}
                               />
                             </div>
                          </td>
                          <td className="px-10 py-8 text-right">
                             <button className="p-4 rounded-full hover:bg-accent hover:text-white text-muted-foreground/30 transition-all duration-500 shadow-lg group-hover:scale-110">
                               <ArrowUpRight size={24} className="stroke-[2px]" />
                             </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
