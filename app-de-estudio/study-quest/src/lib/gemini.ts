import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

// Generar frase inspiradora personalizada según el rendimiento del estudiante
export async function generateInspirationalMessage(context: {
  tasksCompleted: number;
  totalTasks: number;
  attendanceRate: number;
  avatarScale: number;
  courseName?: string;
}) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const completionRate = context.totalTasks > 0
      ? Math.round((context.tasksCompleted / context.totalTasks) * 100)
      : 0;

    const prompt = `
Eres un dinosaurio motivador y sabio que acompaña a estudiantes universitarios.

SITUACIÓN DEL ESTUDIANTE:
- Tareas completadas: ${context.tasksCompleted} de ${context.totalTasks} (${completionRate}%)
- Asistencia: ${context.attendanceRate}%
- Nivel de motivación: ${Math.round(context.avatarScale * 100)}%
${context.courseName ? `- Curso: ${context.courseName}` : ''}

El estudiante está pasando por un momento difícil con bajo rendimiento.

GENERA una frase inspiradora que:
1. INCLUYA una cita o enseñanza de personajes históricos importantes como:
   - Miguel Grau (héroe peruano, ejemplo de honor y perseverancia)
   - Mahatma Gandhi (líder de la no violencia y la persistencia)
   - Nelson Mandela (perseverancia ante la adversidad)
   - Marie Curie (dedicación a la ciencia)
   - Albert Einstein (persistencia en el aprendizaje)
   - Simón Bolívar (libertador, determinación)
   - José de San Martín (estrategia y paciencia)
   
2. Conecta la cita con la situación específica del estudiante
3. Sea corta pero profunda (máximo 50 palabras)
4. Incluya el nombre del personaje histórico
5. Termine con un emoji apropiado
6. Sea motivadora y realista

FORMATO SUGERIDO:
"[Personaje] dijo/enseñó que [cita adaptada]. Tu [situación específica] es temporal, [mensaje de ánimo] [emoji]"

IMPORTANTE: 
- USA citas reales o adaptadas de estos personajes
- Conecta la sabiduría histórica con su situación actual
- Sé específico sobre su rendimiento
- Habla con respeto y admiración por estos líderes

Responde SOLO con la frase, sin comillas ni explicaciones adicionales.
`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    return response.trim();
  } catch (error) {
    console.error('Error al generar mensaje con IA:', error);
    // Fallback a mensajes predefinidos
    return getFallbackMessage(context);
  }
}

// Mensajes de respaldo con citas históricas si falla la IA
function getFallbackMessage(context: {
  tasksCompleted: number;
  totalTasks: number;
  attendanceRate: number;
}) {
  const completionRate = context.totalTasks > 0
    ? Math.round((context.tasksCompleted / context.totalTasks) * 100)
    : 0;

  const messages = [
    {
      condition: completionRate < 30,
      text: "Miguel Grau enseñó que el honor se construye con actos pequeños pero constantes. Tus ${context.tasksCompleted} tareas completadas son el inicio de tu victoria ⚓"
    },
    {
      condition: completionRate < 50,
      text: "Gandhi dijo: 'La fuerza no viene de la capacidad física, sino de la voluntad indomable'. Tu ${completionRate}% es solo el comienzo 🕊️"
    },
    {
      condition: context.attendanceRate < 70,
      text: "Nelson Mandela pasó 27 años perseverando. Tu asistencia del ${context.attendanceRate}% puede mejorar, un día a la vez 🌟"
    },
    {
      condition: true, // default
      text: "Einstein fracasó muchas veces antes de sus descubrimientos. Cada intento te acerca más al éxito 🔬"
    }
  ];

  const selectedMessage = messages.find(m => m.condition) || messages[messages.length - 1];
  return selectedMessage.text
    .replace('${context.tasksCompleted}', context.tasksCompleted.toString())
    .replace('${completionRate}', completionRate.toString())
    .replace('${context.attendanceRate}', context.attendanceRate.toString());
}

// Detectar si el estudiante necesita motivación
export function needsMotivation(context: {
  tasksCompleted: number;
  totalTasks: number;
  attendanceRate: number;
  avatarScale: number;
}): boolean {
  const completionRate = context.totalTasks > 0
    ? (context.tasksCompleted / context.totalTasks) * 100
    : 0;

  // Necesita motivación si:
  // - Completó menos del 50% de tareas
  // - Asistencia menor al 70%
  // - Avatar está pequeño (< 80%)
  return (
    completionRate < 50 ||
    context.attendanceRate < 70 ||
    context.avatarScale < 0.8
  );
}


// Generar mensaje específico con cita de Miguel Grau
export async function generateGrauMessage(context: {
  tasksCompleted: number;
  totalTasks: number;
  attendanceRate: number;
}) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
Eres un historiador experto en Miguel Grau, el Caballero de los Mares peruano.

SITUACIÓN DEL ESTUDIANTE:
- Tareas: ${context.tasksCompleted}/${context.totalTasks}
- Asistencia: ${context.attendanceRate}%

GENERA un mensaje inspirador que:
1. Use una enseñanza o valor de Miguel Grau (honor, deber, perseverancia, valentía, disciplina)
2. Conecte ese valor con la situación académica del estudiante
3. Sea motivador y específico
4. Máximo 45 palabras
5. Incluya un emoji naval o peruano (⚓🇵🇪⛵)

VALORES DE MIGUEL GRAU:
- "El deber antes que todo"
- Honor y palabra
- Perseverancia en la adversidad
- Liderazgo con el ejemplo
- Disciplina y constancia

Responde SOLO con el mensaje, sin comillas.
`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Error generando mensaje de Grau:', error);
    return "Miguel Grau nos enseñó que el deber y la constancia son el camino al honor. Cada tarea que completes es un acto de compromiso contigo mismo ⚓";
  }
}

// Generar mensaje específico con cita de Gandhi
export async function generateGandhiMessage(context: {
  tasksCompleted: number;
  totalTasks: number;
  attendanceRate: number;
}) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
Eres un experto en las enseñanzas de Mahatma Gandhi.

SITUACIÓN DEL ESTUDIANTE:
- Tareas: ${context.tasksCompleted}/${context.totalTasks}
- Asistencia: ${context.attendanceRate}%

GENERA un mensaje inspirador que:
1. Use una cita real o adaptada de Gandhi sobre:
   - Perseverancia ("La fuerza no viene de la capacidad física...")
   - Cambio gradual ("Sé el cambio que quieres ver...")
   - Paciencia ("Primero te ignoran, luego se ríen...")
   - No violencia y paz interior
   
2. Aplique esa sabiduría a su situación académica
3. Sea profundo pero accesible
4. Máximo 45 palabras
5. Incluya emoji de paz o sabiduría (🕊️☮️🙏)

Responde SOLO con el mensaje, sin comillas.
`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Error generando mensaje de Gandhi:', error);
    return "Gandhi enseñó: 'La diferencia entre lo que hacemos y lo que somos capaces de hacer resolvería la mayoría de los problemas del mundo'. Tu potencial es mayor de lo que crees 🕊️";
  }
}
