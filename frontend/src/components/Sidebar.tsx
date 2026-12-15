import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  Activity,
  LogOut,
  History,
  Users,
  Github
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  collapsed?: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label, active, collapsed }) => {
  return (
    <div className={cn(
      "group flex items-center cursor-pointer px-4 py-3 my-2 rounded-2xl transition-all duration-500",
      active 
        ? "bg-gradient-to-r from-accent/20 to-vibrant-indigo/20 text-accent border border-accent/20 shadow-lg shadow-accent/5" 
        : "text-muted-foreground/60 hover:text-foreground hover:bg-white/5 border border-transparent"
    )}>
      <Icon className={cn("w-6 h-6 min-w-[24px] stroke-[2px]", active ? "text-accent" : "group-hover:text-accent group-hover:scale-110 transition-all")} />
      {!collapsed && (
        <span className="ml-4 font-bold text-sm whitespace-nowrap overflow-hidden transition-all duration-500 tracking-tight">
          {label}
        </span>
      )}
      {active && !collapsed && (
        <div className="ml-auto w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_10px_rgba(var(--accent),0.5)]" />
      )}
    </div>
  );
};

export const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={cn(
      "h-screen flex flex-col border-r border-white/10 glass backdrop-blur-3xl transition-all duration-700 ease-in-out z-40 relative",
      collapsed ? "w-24" : "w-80"
    )}>
      <div className="absolute inset-y-0 right-0 w-[2px] bg-gradient-to-b from-transparent via-accent/20 to-transparent" />
      
      {/* Logo Section */}
      <div className="p-10 flex items-center justify-between relative">
        {!collapsed && (
          <div className="flex items-center gap-4 group cursor-pointer">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent via-vibrant-indigo to-vibrant-pink text-white flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-xl shadow-accent/20">
              <Github className="w-7 h-7 stroke-[2px]" />
            </div>
            <span className="text-2xl font-serif font-bold tracking-tight bg-gradient-to-r from-foreground to-accent bg-clip-text text-transparent">
              CodeReviewX
            </span>
          </div>
        )}
        {collapsed && (
           <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent via-vibrant-indigo to-vibrant-pink text-white flex items-center justify-center mx-auto shadow-xl shadow-accent/20">
             <Github className="w-7 h-7 stroke-[2px]" />
           </div>
        )}
      </div>

      <div className="p-4">
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 text-muted-foreground/40 hover:text-foreground transition-all duration-500"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Main Nav */}
      <div className="flex-1 px-5 py-8 overflow-y-auto no-scrollbar relative">
        {!collapsed && <p className="text-[11px] font-bold text-muted-foreground/30 uppercase tracking-[0.3em] px-4 mb-6">Architecture</p>}
        <SidebarItem icon={LayoutDashboard} label="Dashboard" active collapsed={collapsed} />
        <SidebarItem icon={Activity} label="Review Logs" collapsed={collapsed} />
        <SidebarItem icon={Users} label="Contributors" collapsed={collapsed} />
        <SidebarItem icon={History} label="System History" collapsed={collapsed} />
        
        <div className="my-10 border-t border-white/5 mx-4 relative">
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent" />
        </div>
        
        {!collapsed && <p className="text-[11px] font-bold text-muted-foreground/30 uppercase tracking-[0.3em] px-4 mb-6">Configuration</p>}
        <SidebarItem icon={Settings} label="Engine Settings" collapsed={collapsed} />
      </div>

      {/* User Section */}
      <div className="p-8 mt-auto relative">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/10 to-transparent" />
        <div className={cn(
          "rounded-[24px] border border-white/10 bg-white/5 p-4 flex items-center gap-4 transition-all duration-500 hover:bg-white/10 hover:border-accent/20 group cursor-pointer shadow-xl",
          collapsed ? "justify-center" : ""
        )}>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-accent/20 to-vibrant-pink/20 flex items-center justify-center overflow-hidden border border-accent/20 group-hover:scale-110 transition-transform shadow-lg">
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=CodeReviewX" alt="User" className="w-full h-full object-cover" />
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate text-foreground/90">Discerning Dev</p>
              <p className="text-xs text-muted-foreground/40 truncate font-medium">Pro Architecture</p>
            </div>
          )}
          {!collapsed && <LogOut className="w-4 h-4 text-muted-foreground/30 hover:text-vibrant-pink transition-colors" />}
        </div>
      </div>
    </aside>
  );
};
