import { Attendance, useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface AttendanceItemProps {
  attendance: Attendance;
  courseId: string;
}

export function AttendanceItem({ attendance, courseId }: AttendanceItemProps) {
  const updateAttendance = useAppStore((state) => state.updateAttendance);
  
  const isPresent = attendance.status === 'present';

  return (
    <div className={`
      flex items-center justify-between p-3 rounded-lg border-2 transition-all duration-300
      ${isPresent 
        ? 'bg-success/5 border-success/20' 
        : 'bg-destructive/5 border-destructive/20'
      }
    `}>
      <div>
        <p className="font-medium text-foreground">
          {format(new Date(attendance.date), "EEEE, d 'de' MMMM", { locale: es })}
        </p>
        <p className={`text-sm ${isPresent ? 'text-success' : 'text-destructive'}`}>
          {isPresent ? 'Presente' : 'Ausente'}
        </p>
      </div>
      
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={isPresent ? 'default' : 'outline'}
          onClick={() => updateAttendance(courseId, attendance.id, 'present')}
          className="gap-1"
        >
          <Check className="w-4 h-4" />
          Presente
        </Button>
        <Button
          size="sm"
          variant={!isPresent ? 'destructive' : 'outline'}
          onClick={() => updateAttendance(courseId, attendance.id, 'absent')}
          className="gap-1"
        >
          <X className="w-4 h-4" />
          Ausente
        </Button>
      </div>
    </div>
  );
}
