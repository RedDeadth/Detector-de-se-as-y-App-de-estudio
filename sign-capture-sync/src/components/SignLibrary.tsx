import React, { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabaseSignService, SupabaseSignRecord } from '@/lib/supabaseSignService';
import { useToast } from '@/hooks/use-toast';
import { Play, Trash2, Clock, Hand } from 'lucide-react';

interface SignLibraryProps {
  refreshTrigger?: number;
}

export const SignLibrary: React.FC<SignLibraryProps> = ({ refreshTrigger }) => {
  const [signs, setSigns] = useState<SupabaseSignRecord[]>([]);
  const [playingSign, setPlayingSign] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const { toast } = useToast();

  const loadSigns = async () => {
    try {
      const allSigns = await supabaseSignService.getAllSigns();
      setSigns(allSigns);
    } catch (error) {
      console.error('Error loading signs:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las señas",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const playSign = async (sign: SupabaseSignRecord) => {
    try {
      console.log('Starting playback for sign:', sign.name, sign.video_url);
      setPlayingSign(sign.id);
      
      if (videoRef.current && canvasRef.current && sign.video_url) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        
        // Reset video state
        video.pause();
        video.currentTime = 0;
        
        // Set video attributes for better compatibility
        video.muted = true;
        video.playsInline = true;
        video.autoplay = false;
        
        // Set video source
        video.src = sign.video_url;
        
        video.onloadedmetadata = () => {
          console.log('Video metadata loaded:', video.videoWidth, video.videoHeight);
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        };
        
        video.ontimeupdate = () => {
          if (ctx && videoRef.current) {
            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw video frame
            ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
            
            // Ya no dibujamos landmarks porque solo guardamos características geométricas
            // Las señas guardadas ahora solo contienen ángulos, posiciones y orientaciones
            // sin landmarks crudos para mantener la independencia de la persona
          }
        };
        
        video.onended = () => {
          console.log('Video playback ended');
          setPlayingSign(null);
        };
        
        video.onerror = (e) => {
          console.error('Video error:', e);
          toast({
            title: "Error",
            description: "Error al cargar el video",
            variant: "destructive",
          });
          setPlayingSign(null);
        };
        
        // Load and play video
        video.load();
        
        try {
          console.log('Attempting to play video...');
          await video.play();
          console.log('Video playing successfully');
        } catch (playError) {
          console.error('Play error:', playError);
          toast({
            title: "Error",
            description: "No se pudo iniciar la reproducción",
            variant: "destructive",
          });
          setPlayingSign(null);
        }
      }
    } catch (error) {
      console.error('Error playing sign:', error);
      toast({
        title: "Error",
        description: "No se pudo reproducir la seña",
        variant: "destructive",
      });
      setPlayingSign(null);
    }
  };

  const deleteSign = async (id: string, name: string, videoUrl: string | null) => {
    try {
      await supabaseSignService.deleteSign(id, videoUrl);
      setSigns(signs.filter(sign => sign.id !== id));
      toast({
        title: "Seña eliminada",
        description: `"${name}" eliminada exitosamente`,
      });
    } catch (error) {
      console.error('Error deleting sign:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar la seña",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    loadSigns();
  }, [refreshTrigger]);

  if (loading) {
    return (
      <Card className="p-6">
        <div className="text-center">Cargando biblioteca...</div>
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold bg-gradient-tech bg-clip-text text-transparent">
          Biblioteca de Señas
        </h2>
        <p className="text-muted-foreground">
          {signs.length} seña{signs.length !== 1 ? 's' : ''} guardada{signs.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Video player */}
      {playingSign && (
        <div className="space-y-4">
          <div className="relative">
            <video 
              ref={videoRef} 
              className="hidden"
              crossOrigin="anonymous"
              preload="auto"
            />
            <canvas
              ref={canvasRef}
              className="w-full rounded-lg border-2 border-accent shadow-glow-tech max-h-96"
            />
            <div className="absolute top-4 left-4">
              <Badge className="bg-accent text-accent-foreground">
                <Play className="w-3 h-3 mr-1" />
                Reproduciendo
              </Badge>
            </div>
          </div>
        </div>
      )}

      {/* Signs grid */}
      {signs.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No hay señas guardadas aún. Graba tu primera seña arriba.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {signs.map((sign) => (
            <Card key={sign.id} className="p-4 space-y-3">
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">{sign.name}</h3>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">
                    <Clock className="w-3 h-3 mr-1" />
                    {sign.duration}s
                  </Badge>
                  <Badge variant="outline">
                    <Hand className="w-3 h-3 mr-1" />
                    {sign.keyframes.length} frames
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {new Date(sign.created_at).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => playSign(sign)}
                  disabled={playingSign === sign.id}
                  className="flex-1"
                >
                  <Play className="w-3 h-3 mr-1" />
                  {playingSign === sign.id ? 'Reproduciendo...' : 'Reproducir'}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => deleteSign(sign.id, sign.name, sign.video_url)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Card>
  );
};