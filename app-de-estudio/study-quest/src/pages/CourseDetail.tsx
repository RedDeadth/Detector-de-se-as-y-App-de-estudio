import { useParams, Link } from 'react-router-dom';
import { useAppStore } from '@/lib/store';
import { Navbar } from '@/components/Navbar';
import { TaskItem } from '@/components/TaskItem';
import { AttendanceItem } from '@/components/AttendanceItem';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, CheckSquare, Users } from 'lucide-react';

export default function CourseDetail() {
  const { courseId } = useParams();
  const courses = useAppStore((state) => state.courses);
  const course = courses.find(c => c.id === courseId);
  
  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Curso no encontrado</h1>
          <Link to="/">
            <Button>Volver al inicio</Button>
          </Link>
        </div>
      </div>
    );
  }
  
  const completedTasks = course.tasks.filter(t => t.completed).length;
  const totalTasks = course.tasks.length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const presentCount = course.attendance.filter(a => a.status === 'present').length;
  const totalAttendance = course.attendance.length;
  const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        {/* Header */}
        <div className="mb-8 animate-slide-up">
          <Link to="/">
            <Button variant="ghost" className="mb-4 gap-2">
              <ArrowLeft className="w-4 h-4" />
              Volver
            </Button>
          </Link>
          
          <div className="flex items-center gap-4 mb-4">
            <div 
              className="w-4 h-4 rounded-full animate-pulse-glow"
              style={{ backgroundColor: course.color }}
            />
            <h1 className="text-4xl font-bold text-foreground">{course.name}</h1>
          </div>
          
          <div className="flex gap-6 text-sm">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-primary" />
              <span className="text-muted-foreground">
                Tareas: <span className="font-semibold text-foreground">{completedTasks}/{totalTasks}</span>
                <span className="ml-1 text-primary">({progress}%)</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-success" />
              <span className="text-muted-foreground">
                Asistencia: <span className="font-semibold text-foreground">{attendanceRate}%</span>
              </span>
            </div>
          </div>
        </div>
        
        {/* Content */}
        <Tabs defaultValue="tasks" className="animate-fade-in">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-8">
            <TabsTrigger value="tasks" className="gap-2">
              <CheckSquare className="w-4 h-4" />
              Tareas
            </TabsTrigger>
            <TabsTrigger value="attendance" className="gap-2">
              <Users className="w-4 h-4" />
              Asistencia
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="tasks" className="space-y-4">
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-primary" />
                  Mis Tareas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {course.tasks.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No hay tareas todavía
                  </p>
                ) : (
                  course.tasks.map((task) => (
                    <TaskItem key={task.id} task={task} courseId={course.id} />
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="attendance" className="space-y-4">
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-success" />
                  Registro de Asistencia
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {course.attendance.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No hay registros de asistencia
                  </p>
                ) : (
                  course.attendance
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((attendance) => (
                      <AttendanceItem 
                        key={attendance.id} 
                        attendance={attendance} 
                        courseId={course.id} 
                      />
                    ))
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
