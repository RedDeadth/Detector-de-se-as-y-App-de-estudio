import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { triggerCelebration } from './confetti';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string;
  courseId: string;
}

export interface Attendance {
  id: string;
  date: string;
  status: 'present' | 'absent';
  courseId: string;
}

export interface Course {
  id: string;
  name: string;
  color: string;
  tasks: Task[];
  attendance: Attendance[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  stats: {
    tasksCompleted: number;
    totalTasks: number;
    attendanceRate: number;
    currentStreak: number;
  };
}

// Model configuration types
export type ModelType = 'dinosaur' | 'rover';

export interface ModelConfig {
  path: string;
  displayName: string;
  animations: {
    victory: string[];      // For completing tasks
    defeat: string[];       // For uncompleting tasks
    greeting: string[];     // For attendance present
    idle: string[];        // For idle state
  };
}

export const MODEL_CONFIGS: Record<ModelType, ModelConfig> = {
  dinosaur: {
    path: '/models/avatar.glb',
    displayName: 'Dinosaurio',
    animations: {
      victory: ['jump', 'celebrate', 'victory'],
      defeat: ['sad', 'defeat', 'cry'],
      greeting: ['wave', 'hi', 'greet'],
      idle: ['sit', 'idle', 'stand']
    }
  },
  rover: {
    path: '/models/rover.glb',
    displayName: 'Rover',
    animations: {
      victory: ['Congratulate', 'celebrate', 'victory'],
      defeat: ['Embarrassed', 'Hide', 'sad'],
      greeting: ['Pleased', 'wave', 'greet'],
      idle: ['idle', 'sit', 'stand']
    }
  }
};

interface AppState {
  user: User;
  courses: Course[];
  users: User[]; // For leaderboard
  currentAnimation: string;
  avatarScale: number; // Escala del avatar (crece con tareas/asistencias)
  lastFeedbackMessage: string; // Último mensaje del avatar
  selectedModel: ModelType; // Selected avatar model
  addCourse: (course: Course) => void;
  updateCourse: (courseId: string, course: Partial<Course>) => void;
  toggleTask: (courseId: string, taskId: string) => void;
  updateTaskDate: (courseId: string, taskId: string, newDate: string) => void;
  addAttendance: (courseId: string, attendance: Attendance) => void;
  updateAttendance: (courseId: string, attendanceId: string, status: 'present' | 'absent') => void;
  setCurrentAnimation: (animation: string) => void;
  updateUser: (user: Partial<User>) => void;
  setAvatarScale: (scale: number) => void;
  setLastFeedbackMessage: (message: string) => void;
  setSelectedModel: (model: ModelType) => void;
}

const defaultUser: User = {
  id: '1',
  name: 'Estudiante',
  email: 'estudiante@email.com',
  avatar: '',
  stats: {
    tasksCompleted: 0,
    totalTasks: 0,
    attendanceRate: 0,
    currentStreak: 0,
  }
};

const sampleCourses: Course[] = [
  {
    id: '1',
    name: 'Matemáticas',
    color: '#41BFB3',
    tasks: [
      { id: '1', title: 'Resolver ejercicios cap. 5', completed: false, dueDate: '2025-12-01', courseId: '1' },
      { id: '2', title: 'Estudiar para examen', completed: false, dueDate: '2025-12-05', courseId: '1' },
    ],
    attendance: [
      { id: '1', date: '2025-11-20', status: 'present', courseId: '1' },
      { id: '2', date: '2025-11-22', status: 'present', courseId: '1' },
    ]
  },
  {
    id: '2',
    name: 'Programación',
    color: '#9BF2EA',
    tasks: [
      { id: '3', title: 'Proyecto final - API REST', completed: false, dueDate: '2025-12-10', courseId: '2' },
      { id: '4', title: 'Revisar código compañeros', completed: true, dueDate: '2025-11-25', courseId: '2' },
    ],
    attendance: [
      { id: '3', date: '2025-11-21', status: 'present', courseId: '2' },
    ]
  },
  {
    id: '3',
    name: 'Historia',
    color: '#275950',
    tasks: [
      { id: '5', title: 'Leer cap. 8-10', completed: false, dueDate: '2025-11-28', courseId: '3' },
    ],
    attendance: [
      { id: '4', date: '2025-11-19', status: 'absent', courseId: '3' },
    ]
  }
];

const sampleUsers: User[] = [
  { ...defaultUser, id: '1', name: 'Estudiante', stats: { tasksCompleted: 8, totalTasks: 15, attendanceRate: 85, currentStreak: 5 } },
  { ...defaultUser, id: '2', name: 'Ana García', stats: { tasksCompleted: 12, totalTasks: 15, attendanceRate: 95, currentStreak: 8 } },
  { ...defaultUser, id: '3', name: 'Carlos Ruiz', stats: { tasksCompleted: 10, totalTasks: 15, attendanceRate: 80, currentStreak: 3 } },
  { ...defaultUser, id: '4', name: 'María López', stats: { tasksCompleted: 14, totalTasks: 15, attendanceRate: 100, currentStreak: 12 } },
];

// Mensajes motivacionales
const positiveMessages = [
  '¡Gracias por alimentarme! 😊',
  '¡Delicioso! Me siento más fuerte 💪',
  '¡Ñam ñam! Esto me encanta 🌟',
  '¡Sigue así! Estoy creciendo 🌱',
  '¡Qué rico! Dame más 😋',
];

const negativeMessages = [
  'Tengo hambre GRRRR 😤',
  'Intentémoslo más 🥺',
  '¿Dónde está mi comida? 😢',
  'Me estoy encogiendo... 😔',
  'Necesito que completes tus tareas 🙏',
];

const motivationalMessages = [
  '¡Vamos, tú puedes! 💪',
  'La tercera es la vencida 🎯',
  'Para ser felices debemos sacrificar lo que más nos gusta 🌟',
  'No te rindas, estoy contigo 🤝',
  'Cada pequeño paso cuenta 👣',
  'Tú eres más fuerte de lo que crees 💫',
];

const getRandomMessage = (messages: string[]) => {
  return messages[Math.floor(Math.random() * messages.length)];
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: defaultUser,
      courses: sampleCourses,
      users: sampleUsers,
      currentAnimation: 'sitIdle',
      avatarScale: 1.0, // Escala inicial
      lastFeedbackMessage: '',
      selectedModel: 'dinosaur' as ModelType, // Modelo inicial

      addCourse: (course) => set((state) => ({
        courses: [...state.courses, course]
      })),

      updateCourse: (courseId, courseData) => set((state) => ({
        courses: state.courses.map(c => c.id === courseId ? { ...c, ...courseData } : c)
      })),

      toggleTask: (courseId, taskId) => set((state) => {
        let shouldTriggerConfetti = false;
        let isCompleting = false;

        const courses = state.courses.map(course => {
          if (course.id === courseId) {
            const tasks = course.tasks.map(task => {
              if (task.id === taskId) {
                const newCompleted = !task.completed;
                isCompleting = newCompleted;

                // Trigger animation
                if (newCompleted) {
                  setTimeout(() => set({ currentAnimation: 'jump' }), 100);
                }
                return { ...task, completed: newCompleted };
              }
              return task;
            });

            // Check if all tasks are now completed for this course
            const allTasksCompleted = tasks.length > 0 && tasks.every(t => t.completed);
            if (allTasksCompleted) {
              shouldTriggerConfetti = true;
            }

            return { ...course, tasks };
          }
          return course;
        });

        // Trigger confetti if all tasks completed
        if (shouldTriggerConfetti) {
          setTimeout(() => triggerCelebration(), 300);
        }

        // Update user stats
        const totalTasks = courses.reduce((sum, c) => sum + c.tasks.length, 0);
        const completedTasks = courses.reduce((sum, c) => sum + c.tasks.filter(t => t.completed).length, 0);

        // Calcular nueva escala del avatar
        let newScale = state.avatarScale;
        let feedbackMessage = '';

        if (isCompleting) {
          // Crecer 15% del tamaño actual
          newScale = state.avatarScale * 1.15; // +15% del tamaño actual
          feedbackMessage = getRandomMessage(positiveMessages);
        } else {
          // Decrecer 15% (queda el 85%)
          newScale = state.avatarScale * 0.85;
          feedbackMessage = getRandomMessage(negativeMessages);
        }

        return {
          courses,
          avatarScale: newScale,
          lastFeedbackMessage: feedbackMessage,
          user: {
            ...state.user,
            stats: {
              ...state.user.stats,
              tasksCompleted: completedTasks,
              totalTasks
            }
          }
        };
      }),

      updateTaskDate: (courseId, taskId, newDate) => set((state) => ({
        courses: state.courses.map(course => {
          if (course.id === courseId) {
            return {
              ...course,
              tasks: course.tasks.map(task =>
                task.id === taskId ? { ...task, dueDate: newDate } : task
              )
            };
          }
          return course;
        })
      })),

      addAttendance: (courseId, attendance) => set((state) => ({
        courses: state.courses.map(course => {
          if (course.id === courseId) {
            return {
              ...course,
              attendance: [...course.attendance, attendance]
            };
          }
          return course;
        })
      })),

      updateAttendance: (courseId, attendanceId, status) => set((state) => {
        let shouldTriggerConfetti = false;

        const courses = state.courses.map(course => {
          if (course.id === courseId) {
            const updatedAttendance = course.attendance.map(att =>
              att.id === attendanceId ? { ...att, status } : att
            );

            // Check if all attendance records are now present for this course
            const allPresent = updatedAttendance.length > 0 &&
              updatedAttendance.every(a => a.status === 'present');
            if (allPresent && status === 'present') {
              shouldTriggerConfetti = true;
            }

            return {
              ...course,
              attendance: updatedAttendance
            };
          }
          return course;
        });

        // Trigger animation based on status
        setTimeout(() => {
          set({ currentAnimation: status === 'present' ? 'sayHi' : 'sitIdle' });
        }, 100);

        // Trigger confetti if all attendance is present
        if (shouldTriggerConfetti) {
          setTimeout(() => triggerCelebration(), 300);
        }

        // Update attendance rate
        const totalAttendance = courses.reduce((sum, c) => sum + c.attendance.length, 0);
        const presentCount = courses.reduce((sum, c) =>
          sum + c.attendance.filter(a => a.status === 'present').length, 0
        );
        const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

        // Calcular nueva escala del avatar y mensaje
        let newScale = state.avatarScale;
        let feedbackMessage = '';

        if (status === 'present') {
          // Crecer 15% del tamaño actual
          newScale = state.avatarScale * 1.15; // +15% del tamaño actual
          feedbackMessage = getRandomMessage(positiveMessages);
        } else {
          // Decrecer 15% (queda el 85%)
          newScale = state.avatarScale * 0.85;
          feedbackMessage = getRandomMessage(motivationalMessages);
        }

        return {
          courses,
          avatarScale: newScale,
          lastFeedbackMessage: feedbackMessage,
          user: {
            ...state.user,
            stats: {
              ...state.user.stats,
              attendanceRate
            }
          }
        };
      }),

      setCurrentAnimation: (animation) => set({ currentAnimation: animation }),

      updateUser: (userData) => set((state) => ({
        user: { ...state.user, ...userData }
      })),

      setAvatarScale: (scale) => set({ avatarScale: scale }),

      setLastFeedbackMessage: (message) => set({ lastFeedbackMessage: message }),

      setSelectedModel: (model) => set({ selectedModel: model }),
    }),
    {
      name: 'study-app-storage',
    }
  )
);
