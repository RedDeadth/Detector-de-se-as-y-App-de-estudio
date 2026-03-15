import { NavLink } from '@/components/NavLink';
import { Home, BookOpen, User, Trophy } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl bg-gradient-primary bg-clip-text text-transparent">
              StudyApp
            </span>
          </div>
          
          <div className="flex gap-1">
            <NavLink
              to="/"
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
              activeClassName="text-primary bg-primary/10 font-semibold"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Inicio</span>
            </NavLink>
            
            <NavLink
              to="/profile"
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
              activeClassName="text-primary bg-primary/10 font-semibold"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Perfil</span>
            </NavLink>
            
            <NavLink
              to="/leaderboard"
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
              activeClassName="text-primary bg-primary/10 font-semibold"
            >
              <Trophy className="w-4 h-4" />
              <span className="hidden sm:inline">Ranking</span>
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}
