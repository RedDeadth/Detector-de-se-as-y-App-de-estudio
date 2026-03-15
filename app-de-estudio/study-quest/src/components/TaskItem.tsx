import { useState } from 'react';
import { Task, useAppStore } from '@/lib/store';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface TaskItemProps {
  task: Task;
  courseId: string;
}

export function TaskItem({ task, courseId }: TaskItemProps) {
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [tempDate, setTempDate] = useState(task.dueDate);
  const toggleTask = useAppStore((state) => state.toggleTask);
  const updateTaskDate = useAppStore((state) => state.updateTaskDate);

  const handleDateSave = () => {
    if (tempDate !== task.dueDate) {
      updateTaskDate(courseId, task.id, tempDate);
    }
    setIsEditingDate(false);
  };

  const isOverdue = new Date(task.dueDate) < new Date() && !task.completed;

  return (
    <div className={`
      flex items-center gap-3 p-3 rounded-lg border-2 transition-all duration-300
      ${task.completed 
        ? 'bg-success/5 border-success/20' 
        : isOverdue 
          ? 'bg-destructive/5 border-destructive/20'
          : 'bg-card border-border hover:border-primary/50'
      }
    `}>
      <Checkbox 
        checked={task.completed}
        onCheckedChange={() => toggleTask(courseId, task.id)}
        className="w-5 h-5"
      />
      
      <div className="flex-1">
        <p className={`font-medium ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
          {task.title}
        </p>
        
        <div className="flex items-center gap-2 mt-1">
          <Calendar className="w-3 h-3 text-muted-foreground" />
          {isEditingDate ? (
            <input
              type="date"
              value={tempDate}
              onChange={(e) => setTempDate(e.target.value)}
              onBlur={handleDateSave}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleDateSave();
                if (e.key === 'Escape') {
                  setTempDate(task.dueDate);
                  setIsEditingDate(false);
                }
              }}
              className="text-xs px-2 py-1 rounded border border-primary bg-background text-foreground"
              autoFocus
            />
          ) : (
            <button
              onClick={() => setIsEditingDate(true)}
              className={`text-xs hover:text-primary transition-colors ${
                isOverdue && !task.completed ? 'text-destructive font-semibold' : 'text-muted-foreground'
              }`}
            >
              {format(new Date(task.dueDate), "d 'de' MMMM", { locale: es })}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
