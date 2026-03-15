import { supabase } from '@/integrations/supabase/client';
import { FrameData } from './mediapipe';
import { FeatureFrame, SignComparisonService } from './signComparison';

export interface SupabaseSignRecord {
  id: string;
  name: string;
  video_url: string | null;
  keyframes: FeatureFrame[]; // Ahora guardamos características en vez de landmarks crudos
  duration: number;
  created_at: string;
  updated_at: string;
}

class SupabaseSignService {
  async uploadVideo(videoBlob: Blob, signName: string): Promise<string> {
    const fileName = `${Date.now()}-${signName.replace(/\s+/g, '-')}.webm`;
    const filePath = `signs/${fileName}`;

    const { data, error } = await supabase.storage
      .from('sign-videos')
      .upload(filePath, videoBlob, {
        contentType: 'video/webm',
        upsert: false
      });

    if (error) {
      throw new Error(`Error uploading video: ${error.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('sign-videos')
      .getPublicUrl(filePath);

    return publicUrl;
  }

  async saveSign(sign: {
    name: string;
    videoBlob: Blob;
    keyframes: FrameData[];
    duration: number;
  }): Promise<string> {
    // Convertir FrameData (landmarks crudos) a FeatureFrames (características geométricas)
    console.log('🔄 Convirtiendo', sign.keyframes.length, 'frames a características geométricas...');
    const featureFrames = sign.keyframes.map(frame => 
      SignComparisonService.extractFeatureFrame(frame)
    );
    console.log('✓ Características extraídas:', featureFrames.length, 'frames');
    
    // Upload video first
    const videoUrl = await this.uploadVideo(sign.videoBlob, sign.name);

    // Save metadata to database (solo características, no landmarks crudos)
    const { data, error } = await supabase
      .from('signs')
      .insert({
        name: sign.name,
        video_url: videoUrl,
        keyframes: featureFrames as any, // Guardar características en vez de landmarks crudos
        duration: sign.duration,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Error saving sign: ${error.message}`);
    }

    console.log('✓ Seña guardada con características geométricas (no landmarks crudos)');
    return data.id;
  }

  async getAllSigns(): Promise<SupabaseSignRecord[]> {
    const { data, error } = await supabase
      .from('signs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Error loading signs: ${error.message}`);
    }

    return (data || []).map(sign => ({
      ...sign,
      keyframes: sign.keyframes as unknown as FeatureFrame[]
    }));
  }

  async getSign(id: string): Promise<SupabaseSignRecord | null> {
    const { data, error } = await supabase
      .from('signs')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Error loading sign: ${error.message}`);
    }

    return data ? {
      ...data,
      keyframes: data.keyframes as unknown as FeatureFrame[]
    } : null;
  }

  async deleteSign(id: string, videoUrl: string | null): Promise<void> {
    // Delete video from storage if exists
    if (videoUrl) {
      try {
        const path = videoUrl.split('/sign-videos/')[1];
        if (path) {
          await supabase.storage
            .from('sign-videos')
            .remove([path]);
        }
      } catch (error) {
        console.error('Error deleting video:', error);
        // Continue with database deletion even if video deletion fails
      }
    }

    // Delete from database
    const { error } = await supabase
      .from('signs')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Error deleting sign: ${error.message}`);
    }
  }
}

export const supabaseSignService = new SupabaseSignService();
