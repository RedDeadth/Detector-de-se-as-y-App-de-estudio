import { Course } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { BookOpen, CheckCircle2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  const completedTasks = course.tasks.filter(t => t.completed).length;
  const totalTasks = course.tasks.length;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  
  const presentCount = course.attendance.filter(a => a.status === 'present').length;
  const totalAttendance = course.attendance.length;
  const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

  return (
    <Link to={`/course/${course.id}`} className="block group">
      <Card className="hover:shadow-glow transition-all duration-300 hover:-translate-y-1 border-2 hover:border-primary animate-fade-in">
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <div 
              className="w-3 h-3 rounded-full animate-pulse-glow"
              style={{ backgroundColor: course.color }}
            />
            <BookOpen className="w-5 h-5 text-muted-foreground" />
          </div>
          <CardTitle className="text-xl group-hover:text-primary transition-colors">
            {course.name}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2 text-sm">
              <span className="text-muted-foreground flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Tareas
              </span>
              <span className="font-semibold text-foreground">
                {completedTasks}/{totalTasks}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
          
          <div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1">
                <Users className="w-4 h-4" />
                Asistencia
              </span>
              <span className="font-semibold text-foreground">
                {attendanceRate}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
