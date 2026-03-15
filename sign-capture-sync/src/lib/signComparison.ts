import { FrameData, HandLandmarks } from './mediapipe';

export interface ComparisonResult {
  signId: string;
  signName: string;
  similarity: number;
  isMatch: boolean;
}

// Características geométricas extraídas de una mano (independiente de la persona)
export interface HandFeatures {
  // Posición de la muñeca en el plano cartesiano (normalizada)
  wristPosition: { x: number; y: number; z: number };
  // Ángulos de articulaciones de cada dedo [pulgar, índice, medio, anular, meñique]
  // Cada dedo tiene 2 ángulos (3 articulaciones consecutivas)
  fingerAngles: number[][]; // 5 dedos x 2 ángulos = 10 valores
  // Dirección normalizada de cada dedo (vector unitario base->punta)
  fingerDirections: number[][]; // 5 dedos x 3 coordenadas = 15 valores
  // Extensión de cada dedo (ratio distancia punta-muñeca / base-muñeca)
  fingerExtensions: number[]; // 5 valores
  // Orientación de la palma (vector normal)
  palmOrientation: number[]; // 3 valores
  // Posiciones relativas de las puntas respecto a la muñeca
  fingertipRelativePositions: number[][]; // 5 puntas x 3 coordenadas = 15 valores
  // Distancias entre puntas de dedos
  fingertipDistances: number[]; // 10 valores (combinaciones de 5 puntas)
}

// Frame de características (en lugar de landmarks crudos)
export interface FeatureFrame {
  timestamp: number;
  hands: HandFeatures[]; // Máximo 2 manos
}

export class SignComparisonService {
  private readonly SIMILARITY_THRESHOLD = 0.92; // Más estricto para mayor exactitud
  private readonly TARGET_FRAMES = 60; // Normalizar a 60 frames (8 segundos a ~7.5 fps)
  private readonly MIN_QUALITY_FRAMES = 40; // Mínimo de frames de calidad requeridos

  /**
   * Normaliza una secuencia de frames a una duración específica
   */
  private normalizeSequence(frames: FeatureFrame[]): FeatureFrame[] {
    if (frames.length === 0) return [];
    
    const normalized: FeatureFrame[] = [];
    const step = (frames.length - 1) / (this.TARGET_FRAMES - 1);

    for (let i = 0; i < this.TARGET_FRAMES; i++) {
      const index = Math.round(i * step);
      normalized.push(frames[Math.min(index, frames.length - 1)]);
    }

    return normalized;
  }

  /**
   * Calcula el punto de referencia central del plano cartesiano
   * Como los frames ya vienen normalizados, usamos el origen (0, 0, 0)
   */
  private calculateReferencePoint(hands: HandLandmarks[]): { x: number, y: number, z: number } {
    // Los frames ya están normalizados respecto al centro fijo (0.5, 0.5, 0)
    // Ahora usamos el origen como referencia
    return { x: 0, y: 0, z: 0 };
  }

  /**
   * Calcula la escala de normalización basada en el tamaño característico
   */
  private calculateNormalizationScale(hands: HandLandmarks[]): number {
    if (hands.length === 0) return 1.0;
    
    // Como los frames ya vienen con escala normalizada desde la captura,
    // usamos escala unitaria para evitar doble normalización
    return 1.0;
  }

  /**
   * Calcula el ángulo entre tres puntos (en radianes) - método estático para uso externo
   */
  private static calculateAngle(p1: {x: number, y: number, z: number}, p2: {x: number, y: number, z: number}, p3: {x: number, y: number, z: number}): number {
    const v1 = { x: p1.x - p2.x, y: p1.y - p2.y, z: p1.z - p2.z };
    const v2 = { x: p3.x - p2.x, y: p3.y - p2.y, z: p3.z - p2.z };
    
    const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
    const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y + v1.z * v1.z);
    const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y + v2.z * v2.z);
    
    if (mag1 === 0 || mag2 === 0) return 0;
    
    const cosAngle = dot / (mag1 * mag2);
    return Math.acos(Math.max(-1, Math.min(1, cosAngle)));
  }

  /**
   * Calcula la dirección de un vector (normalizado) - método estático para uso externo
   */
  private static calculateDirection(p1: {x: number, y: number, z: number}, p2: {x: number, y: number, z: number}): number[] {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dz = p2.z - p1.z;
    const mag = Math.sqrt(dx * dx + dy * dy + dz * dz);
    
    if (mag === 0) return [0, 0, 0];
    return [dx / mag, dy / mag, dz / mag];
  }

  /**
   * Extrae características geométricas de un FrameData
   * Retorna un FeatureFrame con solo datos relevantes (sin fondo ni visuales)
   */
  public static extractFeatureFrame(frameData: FrameData): FeatureFrame {
    const handFeatures: HandFeatures[] = [];
    
    frameData.hands.forEach(hand => {
      if (hand.landmarks.length !== 21) return;
      
      const landmarks = hand.landmarks;
      const wrist = landmarks[0];
      
      // Estructura de dedos: [base, pip, dip, tip]
      const fingers = [
        [1, 2, 3, 4],    // Pulgar
        [5, 6, 7, 8],    // Índice
        [9, 10, 11, 12], // Medio
        [13, 14, 15, 16],// Anular
        [17, 18, 19, 20] // Meñique
      ];
      
      const fingerAngles: number[][] = [];
      const fingerDirections: number[][] = [];
      const fingerExtensions: number[] = [];
      
      fingers.forEach(finger => {
        // Calcular ángulos de articulaciones
        const angles: number[] = [];
        for (let i = 0; i < finger.length - 2; i++) {
          const angle = SignComparisonService.calculateAngle(
            landmarks[finger[i]],
            landmarks[finger[i + 1]],
            landmarks[finger[i + 2]]
          );
          angles.push(angle);
        }
        fingerAngles.push(angles);
        
        // Dirección del dedo
        const direction = SignComparisonService.calculateDirection(
          landmarks[finger[0]],
          landmarks[finger[finger.length - 1]]
        );
        fingerDirections.push(direction);
        
        // Extensión del dedo
        const tipDistance = Math.sqrt(
          Math.pow(landmarks[finger[finger.length - 1]].x - wrist.x, 2) +
          Math.pow(landmarks[finger[finger.length - 1]].y - wrist.y, 2) +
          Math.pow(landmarks[finger[finger.length - 1]].z - wrist.z, 2)
        );
        const baseDistance = Math.sqrt(
          Math.pow(landmarks[finger[0]].x - wrist.x, 2) +
          Math.pow(landmarks[finger[0]].y - wrist.y, 2) +
          Math.pow(landmarks[finger[0]].z - wrist.z, 2)
        );
        fingerExtensions.push(baseDistance > 0 ? tipDistance / baseDistance : 0);
      });
      
      // Orientación de la palma
      const palmOrientation = SignComparisonService.calculateDirection(
        wrist,
        {
          x: (landmarks[5].x + landmarks[17].x) / 2,
          y: (landmarks[5].y + landmarks[17].y) / 2,
          z: (landmarks[5].z + landmarks[17].z) / 2
        }
      );
      
      // Posiciones relativas de las puntas
      const fingertipRelativePositions: number[][] = [];
      [4, 8, 12, 16, 20].forEach(tipIndex => {
        const tip = landmarks[tipIndex];
        fingertipRelativePositions.push([
          tip.x - wrist.x,
          tip.y - wrist.y,
          tip.z - wrist.z
        ]);
      });
      
      // Distancias entre puntas
      const fingertipDistances: number[] = [];
      const tips = [4, 8, 12, 16, 20];
      for (let i = 0; i < tips.length - 1; i++) {
        for (let j = i + 1; j < tips.length; j++) {
          const dist = Math.sqrt(
            Math.pow(landmarks[tips[i]].x - landmarks[tips[j]].x, 2) +
            Math.pow(landmarks[tips[i]].y - landmarks[tips[j]].y, 2) +
            Math.pow(landmarks[tips[i]].z - landmarks[tips[j]].z, 2)
          );
          fingertipDistances.push(dist);
        }
      }
      
      handFeatures.push({
        wristPosition: { x: wrist.x, y: wrist.y, z: wrist.z },
        fingerAngles,
        fingerDirections,
        fingerExtensions,
        palmOrientation,
        fingertipRelativePositions,
        fingertipDistances
      });
    });
    
    return {
      timestamp: frameData.timestamp,
      hands: handFeatures
    };
  }

  /**
   * Convierte HandFeatures a vector numérico para comparación
   */
  private featuresToVector(handFeatures: HandFeatures): number[] {
    const features: number[] = [];
    
    // Posición de la muñeca
    features.push(handFeatures.wristPosition.x, handFeatures.wristPosition.y, handFeatures.wristPosition.z);
    
    // Ángulos de dedos (5 dedos x 2 ángulos = 10 valores)
    handFeatures.fingerAngles.forEach(angles => {
      features.push(...angles);
    });
    
    // Direcciones de dedos (5 dedos x 3 coordenadas = 15 valores)
    handFeatures.fingerDirections.forEach(direction => {
      features.push(...direction);
    });
    
    // Extensiones de dedos (5 valores)
    features.push(...handFeatures.fingerExtensions);
    
    // Orientación de la palma (3 valores)
    features.push(...handFeatures.palmOrientation);
    
    // Posiciones relativas de puntas (5 puntas x 3 coordenadas = 15 valores)
    handFeatures.fingertipRelativePositions.forEach(pos => {
      features.push(...pos);
    });
    
    // Distancias entre puntas (10 valores)
    features.push(...handFeatures.fingertipDistances);
    
    return features; // Total: 3 + 10 + 15 + 5 + 3 + 15 + 10 = 61 valores por mano
  }

  /**
   * Extrae características de un FeatureFrame completo
   */
  private extractFeatures(featureFrame: FeatureFrame): number[] {
    const features: number[] = [];
    
    featureFrame.hands.forEach(hand => {
      features.push(...this.featuresToVector(hand));
    });

    // Si no hay manos detectadas, retornar vector nulo
    if (features.length === 0) {
      return new Array(122).fill(0); // 2 manos * 61 features
    }

    // Normalizar tamaño del vector para 2 manos
    while (features.length < 122) {
      features.push(0);
    }

    return features.slice(0, 122);
  }

  /**
   * Calcula la similitud de coseno entre dos vectores
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    if (normA === 0 || normB === 0) return 0;

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Implementación de Dynamic Time Warping (DTW)
   */
  private calculateDTW(seq1: number[][], seq2: number[][]): number {
    const m = seq1.length;
    const n = seq2.length;
    
    // Matriz de costos
    const dtw: number[][] = Array(m).fill(null).map(() => Array(n).fill(Infinity));
    
    // Inicializar primera celda
    dtw[0][0] = this.euclideanDistance(seq1[0], seq2[0]);

    // Llenar primera fila y columna
    for (let i = 1; i < m; i++) {
      dtw[i][0] = dtw[i-1][0] + this.euclideanDistance(seq1[i], seq2[0]);
    }
    
    for (let j = 1; j < n; j++) {
      dtw[0][j] = dtw[0][j-1] + this.euclideanDistance(seq1[0], seq2[j]);
    }

    // Llenar el resto de la matriz
    for (let i = 1; i < m; i++) {
      for (let j = 1; j < n; j++) {
        const cost = this.euclideanDistance(seq1[i], seq2[j]);
        dtw[i][j] = cost + Math.min(
          dtw[i-1][j],    // inserción
          dtw[i][j-1],    // eliminación
          dtw[i-1][j-1]   // coincidencia
        );
      }
    }

    // Normalizar por la longitud del camino
    return dtw[m-1][n-1] / (m + n);
  }

  /**
   * Calcula la distancia euclidiana entre dos vectores
   */
  private euclideanDistance(a: number[], b: number[]): number {
    if (a.length !== b.length) return Infinity;
    
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      sum += Math.pow(a[i] - b[i], 2);
    }
    
    return Math.sqrt(sum);
  }

  /**
   * Compara dos secuencias de señas (usando FeatureFrames)
   */
  private compareSequences(sequence1: FeatureFrame[], sequence2: FeatureFrame[]): number {
    try {
      // Validar que las secuencias no estén vacías
      if (!sequence1 || sequence1.length === 0 || !sequence2 || sequence2.length === 0) {
        console.warn('Una o ambas secuencias están vacías');
        return 0;
      }

      // Normalizar ambas secuencias
      const norm1 = this.normalizeSequence(sequence1);
      const norm2 = this.normalizeSequence(sequence2);

      // Validar secuencias normalizadas
      if (norm1.length === 0 || norm2.length === 0) {
        console.warn('Error en la normalización de secuencias');
        return 0;
      }

      // Extraer características de cada frame
      const features1 = norm1.map(frame => this.extractFeatures(frame));
      const features2 = norm2.map(frame => this.extractFeatures(frame));

      // Validar que se extrajeron características
      if (features1.length === 0 || features2.length === 0) {
        console.warn('No se pudieron extraer características de los frames');
        return 0;
      }

      // Calcular DTW
      const dtwDistance = this.calculateDTW(features1, features2);
      
      // Validar que el DTW es un número válido
      if (isNaN(dtwDistance) || !isFinite(dtwDistance)) {
        console.warn('DTW calculó una distancia inválida');
        return 0;
      }
      
      // Convertir distancia DTW a similitud (0-1)
      const maxDistance = 10; // Distancia máxima esperada para normalizar
      const dtwSimilarity = Math.max(0, 1 - (dtwDistance / maxDistance));

      // Calcular similitud promedio frame por frame usando coseno
      let cosineSimilaritySum = 0;
      const minFrames = Math.min(features1.length, features2.length);
      
      for (let i = 0; i < minFrames; i++) {
        const cosineResult = this.cosineSimilarity(features1[i], features2[i]);
        if (!isNaN(cosineResult) && isFinite(cosineResult)) {
          cosineSimilaritySum += cosineResult;
        }
      }
      
      const avgCosineSimilarity = minFrames > 0 ? cosineSimilaritySum / minFrames : 0;

      // Validar similitudes finales
      const finalDtwSim = isNaN(dtwSimilarity) ? 0 : dtwSimilarity;
      const finalCosineSim = isNaN(avgCosineSimilarity) ? 0 : avgCosineSimilarity;

      // Combinar métricas con pesos optimizados para mayor exactitud
      const finalSimilarity = (finalDtwSim * 0.7) + (finalCosineSim * 0.3);
      
      // Aplicar función de suavizado para penalizar similitudes mediocres
      const smoothedSimilarity = Math.pow(finalSimilarity, 1.2);
      
      return Math.max(0, Math.min(1, smoothedSimilarity)); // Asegurar que esté entre 0 y 1
    } catch (error) {
      console.error('Error en compareSequences:', error);
      return 0;
    }
  }

  /**
   * Compara una seña grabada con todas las señas en la base de datos
   */
  async compareWithDatabase(recordedFrames: FeatureFrame[], savedSigns: Array<{id: string, name: string, keyframes: FeatureFrame[]}>): Promise<ComparisonResult[]> {
    const results: ComparisonResult[] = [];

    // Validar que tenemos frames para comparar
    if (!recordedFrames || recordedFrames.length === 0) {
      console.warn('No hay frames grabados para comparar');
      return results;
    }

    // Validar que tenemos señas guardadas
    if (!savedSigns || savedSigns.length === 0) {
      console.warn('No hay señas guardadas para comparar');
      return results;
    }

    for (const savedSign of savedSigns) {
      try {
        // Validar que la seña guardada tiene keyframes
        if (!savedSign.keyframes || savedSign.keyframes.length === 0) {
          console.warn(`Seña ${savedSign.name} no tiene keyframes válidos`);
          continue;
        }

        const similarity = this.compareSequences(recordedFrames, savedSign.keyframes);
        
        results.push({
          signId: savedSign.id,
          signName: savedSign.name,
          similarity,
          isMatch: similarity >= this.SIMILARITY_THRESHOLD
        });
      } catch (error) {
        console.error(`Error comparando seña ${savedSign.name}:`, error);
        // Continuar con la siguiente seña en caso de error
        continue;
      }
    }

    // Ordenar por similitud descendente
    return results.sort((a, b) => b.similarity - a.similarity);
  }

  /**
   * Encuentra la mejor coincidencia si existe
   */
  async findBestMatch(recordedFrames: FeatureFrame[], savedSigns: Array<{id: string, name: string, keyframes: FeatureFrame[]}>): Promise<ComparisonResult | null> {
    const results = await this.compareWithDatabase(recordedFrames, savedSigns);
    
    if (results.length > 0 && results[0].isMatch) {
      return results[0];
    }
    
    return null;
  }
}

export const signComparisonService = new SignComparisonService();