import { useAppStore } from '@/lib/store';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Medal, Award, TrendingUp, Target, Flame } from 'lucide-react';

export default function Leaderboard() {
  const { users, user } = useAppStore();
  
  // Calculate ranking based on completion rate, attendance, and streak
  const rankedUsers = [...users].sort((a, b) => {
    const scoreA = (a.stats.tasksCompleted / (a.stats.totalTasks || 1)) * 40 +
                   a.stats.attendanceRate * 0.4 +
                   a.stats.currentStreak * 2;
    const scoreB = (b.stats.tasksCompleted / (b.stats.totalTasks || 1)) * 40 +
                   b.stats.attendanceRate * 0.4 +
                   b.stats.currentStreak * 2;
    return scoreB - scoreA;
  });
  
  const getRankIcon = (index: number) => {
    switch(index) {
      case 0:
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 1:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 2:
        return <Award className="w-6 h-6 text-amber-700" />;
      default:
        return <div className="w-6 h-6 flex items-center justify-center text-muted-foreground font-bold">{index + 1}</div>;
    }
  };
  
  const getRankBg = (index: number, isCurrentUser: boolean) => {
    if (isCurrentUser) return 'bg-primary/10 border-primary/30';
    switch(index) {
      case 0:
        return 'bg-yellow-500/5 border-yellow-500/20';
      case 1:
        return 'bg-gray-400/5 border-gray-400/20';
      case 2:
        return 'bg-amber-700/5 border-amber-700/20';
      default:
        return 'bg-card border-border';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 animate-slide-up">
            <h1 className="text-4xl font-bold mb-2">
              <span className="bg-gradient-primary bg-clip-text text-transparent">Ranking</span> de Estudiantes
            </h1>
            <p className="text-muted-foreground">
              Basado en tareas completadas, asistencia y racha de días
            </p>
          </div>
          
          <div className="space-y-4">
            {rankedUsers.map((rankUser, index) => {
              const isCurrentUser = rankUser.id === user.id;
              const completionRate = rankUser.stats.totalTasks > 0 
                ? Math.round((rankUser.stats.tasksCompleted / rankUser.stats.totalTasks) * 100)
                : 0;
              
              return (
                <Card 
                  key={rankUser.id}
                  className={`
                    border-2 transition-all duration-300 hover:shadow-glow animate-fade-in
                    ${getRankBg(index, isCurrentUser)}
                    ${isCurrentUser ? 'ring-2 ring-primary' : ''}
                  `}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0">
                        {getRankIcon(index)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-bold text-foreground truncate">
                            {rankUser.name}
                            {isCurrentUser && (
                              <span className="ml-2 text-sm text-primary font-normal">(Tú)</span>
                            )}
                          </h3>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Target className="w-4 h-4 text-primary" />
                            <div>
                              <p className="text-muted-foreground text-xs">Tareas</p>
                              <p className="font-semibold text-foreground">{completionRate}%</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-success" />
                            <div>
                              <p className="text-muted-foreground text-xs">Asistencia</p>
                              <p className="font-semibold text-foreground">{rankUser.stats.attendanceRate}%</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Flame className="w-4 h-4 text-destructive" />
                            <div>
                              <p className="text-muted-foreground text-xs">Racha</p>
                              <p className="font-semibold text-foreground">{rankUser.stats.currentStreak}d</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
