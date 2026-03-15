import { FilesetResolver, HandLandmarker, HandLandmarkerResult } from '@mediapipe/tasks-vision';

export interface HandKeypoint {
  x: number;
  y: number;
  z: number;
}

export interface HandLandmarks {
  landmarks: HandKeypoint[];
  handedness: string;
}

export interface FrameData {
  timestamp: number;
  hands: HandLandmarks[];
}

export class HandDetector {
  private handLandmarker: HandLandmarker | null = null;
  private onResults: ((results: HandLandmarkerResult) => void) | null = null;
  private isProcessing: boolean = false;
  private animationFrameId: number | null = null;

  constructor() {
    // HandLandmarker instance will be created during initialize()
  }

  /**
   * Normaliza un frame usando un plano cartesiano fijo
   * El punto de referencia (0.5, 0.5, 0) representa el centro del frame y NO se mueve
   */
  public static normalizeFrameWithFixedPlane(frameData: FrameData): FrameData {
    const FIXED_REFERENCE_POINT = { x: 0.5, y: 0.5, z: 0 }; // Centro fijo del plano
    
    // Calcular escala de normalización basada en el tamaño de las manos detectadas
    let scale = 1.0;
    if (frameData.hands.length === 2) {
      // Usar distancia entre muñecas como escala
      const wrist1 = frameData.hands[0].landmarks[0];
      const wrist2 = frameData.hands[1].landmarks[0];
      const distance = Math.sqrt(
        Math.pow(wrist1.x - wrist2.x, 2) + 
        Math.pow(wrist1.y - wrist2.y, 2) + 
        Math.pow(wrist1.z - wrist2.z, 2)
      );
      scale = distance > 0.01 ? distance : 1.0;
    } else if (frameData.hands.length === 1) {
      // Usar tamaño de la mano
      const wrist = frameData.hands[0].landmarks[0];
      const middleTip = frameData.hands[0].landmarks[12];
      const handSize = Math.sqrt(
        Math.pow(middleTip.x - wrist.x, 2) + 
        Math.pow(middleTip.y - wrist.y, 2) + 
        Math.pow(middleTip.z - wrist.z, 2)
      );
      scale = handSize > 0.01 ? handSize : 1.0;
    }
    
    // Normalizar cada mano respecto al plano fijo
    const normalizedHands = frameData.hands.map(hand => ({
      ...hand,
      landmarks: hand.landmarks.map(landmark => ({
        x: (landmark.x - FIXED_REFERENCE_POINT.x) / scale,
        y: (landmark.y - FIXED_REFERENCE_POINT.y) / scale,
        z: (landmark.z - FIXED_REFERENCE_POINT.z) / scale
      }))
    }));
    
    return {
      ...frameData,
      hands: normalizedHands
    };
  }

  public async initialize(videoElement: HTMLVideoElement, onResultsCallback: (results: HandLandmarkerResult) => void): Promise<void> {
    this.onResults = onResultsCallback;

    try {
      // Initialize MediaPipe Tasks Vision
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );
      
      this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: { 
          modelAssetPath: "/models/hand_landmarker.task"
        },
        numHands: 2,
        runningMode: "VIDEO",
        minHandDetectionConfidence: 0.3,
        minHandPresenceConfidence: 0.3,
        minTrackingConfidence: 0.3
      });
      
      console.log('HandDetector inicializado correctamente con tasks-vision');
      
      // Start detection loop
      this.detectHands(videoElement);
      
    } catch (error) {
      console.error('Error inicializando HandDetector:', error);
      throw new Error(`No se pudo inicializar MediaPipe HandLandmarker: ${error.message}`);
    }
  }

  private detectHands = (videoElement: HTMLVideoElement) => {
    if (videoElement.readyState >= 2 && this.handLandmarker && !this.isProcessing) {
      this.isProcessing = true;
      try {
        const results = this.handLandmarker.detectForVideo(videoElement, performance.now());
        if (this.onResults) {
          this.onResults(results);
        }
      } catch (error) {
        console.error('Error detecting hands:', error);
      } finally {
        this.isProcessing = false;
      }
    }
    
    this.animationFrameId = requestAnimationFrame(() => this.detectHands(videoElement));
  }

  public stop(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.handLandmarker) {
      this.handLandmarker.close();
      this.handLandmarker = null;
    }
  }

  public static extractHandData(results: HandLandmarkerResult): HandLandmarks[] {
    const handsData: HandLandmarks[] = [];

    try {
      if (results.landmarks && results.handedness) {
        console.log('Extrayendo datos de', results.landmarks.length, 'manos detectadas');
        
        for (let i = 0; i < results.landmarks.length; i++) {
          const landmarks = results.landmarks[i];
          const handedness = results.handedness[i];

          if (landmarks && landmarks.length === 21) {
            handsData.push({
              landmarks: landmarks.map(landmark => ({
                x: landmark.x,
                y: landmark.y,
                z: landmark.z || 0
              })),
              handedness: handedness[0]?.displayName || 'Unknown'
            });
          } else {
            console.warn('Landmarks incompletos detectados:', landmarks?.length || 0);
          }
        }
        
        console.log('Datos de manos extraídos exitosamente:', handsData.length);
      } else {
        // No hay manos detectadas - esto es normal
      }
    } catch (error) {
      console.error('Error extrayendo datos de manos:', error);
    }

    return handsData;
  }
}