import { useAppStore } from '@/lib/store';
import { CourseCard } from '@/components/CourseCard';
import { Navbar } from '@/components/Navbar';
import { Avatar3D } from '@/components/Avatar3D';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, TrendingUp, Flame, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { generateInspirationalMessage, generateGrauMessage, generateGandhiMessage, needsMotivation } from '@/lib/gemini';

export default function Dashboard() {
  const { courses, user, avatarScale } = useAppStore();
  const [aiMessage, setAiMessage] = useState<string>('');
  const [loadingAI, setLoadingAI] = useState(false);

  const totalTasks = courses.reduce((sum, course) => sum + course.tasks.length, 0);
  const completedTasks = courses.reduce((sum, course) =>
    sum + course.tasks.filter(t => t.completed).length, 0
  );
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalAttendance = courses.reduce((sum, course) => sum + course.attendance.length, 0);
  const presentCount = courses.reduce((sum, course) =>
    sum + course.attendance.filter(a => a.status === 'present').length, 0
  );
  const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

  // Generar mensaje motivacional con IA si el estudiante necesita apoyo
  useEffect(() => {
    const checkAndGenerateMessage = async () => {
      const needs = needsMotivation({
        tasksCompleted: completedTasks,
        totalTasks,
        attendanceRate,
        avatarScale
      });

      if (needs && !aiMessage && !loadingAI) {
        setLoadingAI(true);
        try {
          // Alternar entre diferentes tipos de mensajes
          const messageType = Math.floor(Math.random() * 3);
          let message = '';
          
          if (messageType === 0) {
            // Mensaje general con citas variadas
            message = await generateInspirationalMessage({
              tasksCompleted: completedTasks,
              totalTasks,
              attendanceRate,
              avatarScale
            });
          } else if (messageType === 1) {
            // Mensaje específico de Miguel Grau
            message = await generateGrauMessage({
              tasksCompleted: completedTasks,
              totalTasks,
              attendanceRate
            });
          } else {
            // Mensaje específico de Gandhi
            message = await generateGandhiMessage({
              tasksCompleted: completedTasks,
              totalTasks,
              attendanceRate
            });
          }
          
          setAiMessage(message);
        } catch (error) {
          console.error('Error generando mensaje:', error);
        } finally {
          setLoadingAI(false);
        }
      }
    };

    checkAndGenerateMessage();
  }, [completedTasks, totalTasks, attendanceRate, avatarScale]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 pt-24 pb-12">
        {/* Mensaje motivacional de IA */}
        {aiMessage && (
          <Card className="mb-8 border-2 border-primary bg-gradient-to-r from-primary/10 to-accent/10 animate-fade-in">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-primary animate-pulse" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                    🦖 Tu dinosaurio tiene un mensaje para ti
                  </h3>
                  <p className="text-foreground/90 text-base leading-relaxed">
                    {aiMessage}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    💡 Generado con IA para motivarte
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {loadingAI && (
          <Card className="mb-8 border-2 border-primary/50 animate-pulse">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <Sparkles className="w-6 h-6 text-primary animate-spin" />
                <p className="text-muted-foreground">
                  Tu dinosaurio está pensando en algo especial para decirte...
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Hero Section with Avatar */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className="space-y-6 animate-slide-up">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2">
                ¡Hola, <span className="bg-gradient-primary bg-clip-text text-transparent">{user.name}</span>!
              </h1>
              <p className="text-xl text-muted-foreground">
                Sigue así, estás haciendo un gran trabajo 🎯
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader className="pb-2 pt-3 px-3 sm:px-6">
                  <div className="flex items-center justify-center">
                    <Target className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                  </div>
                </CardHeader>
                <CardContent className="px-3 pb-3 sm:px-6">
                  <div className="text-2xl sm:text-3xl font-bold text-foreground text-center">{completionRate}%</div>
                  <p className="text-xs sm:text-sm text-muted-foreground text-center">Tareas completadas</p>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader className="pb-2 pt-3 px-3 sm:px-6">
                  <div className="flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
                  </div>
                </CardHeader>
                <CardContent className="px-3 pb-3 sm:px-6">
                  <div className="text-2xl sm:text-3xl font-bold text-foreground text-center">{attendanceRate}%</div>
                  <p className="text-xs sm:text-sm text-muted-foreground text-center">Asistencia</p>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader className="pb-2 pt-3 px-3 sm:px-6">
                  <div className="flex items-center justify-center">
                    <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-destructive" />
                  </div>
                </CardHeader>
                <CardContent className="px-3 pb-3 sm:px-6">
                  <div className="text-2xl sm:text-3xl font-bold text-foreground text-center">{user.stats.currentStreak}</div>
                  <p className="text-xs sm:text-sm text-muted-foreground text-center">Días de racha</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Avatar */}
          <Card className="border-2 animate-fade-in overflow-hidden shadow-card">
            <CardHeader>
              <CardTitle className="text-center flex flex-col items-center justify-center gap-2">
                <span>Tu Compañero de Estudio</span>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-normal text-muted-foreground">Tamaño:</span>
                  <span
                    className="text-lg font-bold px-3 py-1 rounded-full"
                    style={{
                      background: avatarScale >= 10
                        ? 'linear-gradient(135deg, #a855f7, #9333ea)' // Morado épico
                        : avatarScale >= 5
                          ? 'linear-gradient(135deg, #4ade80, #22c55e)' // Verde grande
                          : avatarScale >= 1.0
                            ? 'linear-gradient(135deg, #fbbf24, #f59e0b)' // Amarillo normal
                            : 'linear-gradient(135deg, #f87171, #ef4444)', // Rojo pequeño
                      color: 'white',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }}
                  >
                    {Math.round(avatarScale * 100)}%
                  </span>
                  <span className="text-xs">
                    {avatarScale >= 10
                      ? '👑 ÉPICO'
                      : avatarScale >= 5
                        ? '🌟 GIGANTE'
                        : avatarScale >= 1.0
                          ? '😊 Normal'
                          : '😢 Pequeño'}
                  </span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <Avatar3D />
            </CardContent>
          </Card>
        </div>

        {/* Courses Grid */}
        <div>
          <h2 className="text-2xl font-bold mb-6 text-foreground">Tus Cursos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course, index) => (
              <div
                key={course.id}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
