import React from 'react';
import { Search, Bell, Settings, Command, Github } from 'lucide-react';
import { Link } from 'react-router-dom';

export const TopNav: React.FC = () => {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between px-8 border-b border-border/40 backdrop-blur-md bg-background/60 relative">
      <div className="absolute inset-x-0 bottom-[-1px] h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent" />
      
      <div className="flex items-center gap-8 relative">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-primary text-primary-foreground group-hover:bg-accent transition-all duration-500 shadow-premium">
            <Github className="h-5 w-5 stroke-[1.5px]" />
          </div>
          <span className="font-serif text-xl tracking-tight font-bold text-foreground">
            Code <span className="text-accent italic">Reviewer</span>
          </span>
        </Link>

        <div className="relative group hidden lg:block">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-muted-foreground/50 group-focus-within:text-accent transition-colors" />
          </div>
          <input 
            type="text" 
            placeholder="Search reviews..." 
            className="w-[320px] h-10 pl-10 pr-12 rounded-sm bg-secondary/50 border border-border/50 text-sm focus:outline-none focus:ring-1 focus:ring-accent/30 focus:border-accent/40 transition-all duration-300"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded-sm border border-border bg-background text-[10px] text-muted-foreground font-medium shadow-sm">
             <Command size={10} /> K
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6 relative">
        <button className="relative p-2 rounded-sm text-muted-foreground hover:text-accent hover:bg-accent/5 transition-all duration-300 group">
          <Bell size={18} className="stroke-[1.5px]" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent animate-pulse border border-background shadow-glow" />
        </button>

        <button className="p-2 rounded-sm text-muted-foreground hover:text-accent hover:bg-accent/5 transition-all duration-300">
          <Settings size={18} className="stroke-[1.5px]" />
        </button>

        <div className="w-px h-4 bg-border/60 mx-1" />

        <div className="flex items-center gap-3 pl-2 group cursor-pointer relative">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-foreground leading-tight">Alex Sterling</p>
            <p className="text-[9px] text-accent font-bold tracking-widest uppercase opacity-80">Senior Architect</p>
          </div>
          <div className="w-9 h-9 rounded-sm border border-border/60 p-0.5 transition-all duration-300 group-hover:border-accent/40 shadow-sm overflow-hidden bg-background">
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" alt="User" className="w-full h-full object-cover grayscale-[0.2] contrast-[1.1]" />
          </div>
        </div>
      </div>
    </header>
  );
};
