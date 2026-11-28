import {
  AudioModule,
  createAudioPlayer,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  RecordingPresets,
} from 'expo-audio';
import type { AudioPlayer, AudioRecorder } from 'expo-audio/build/AudioModule.types';
import { supabase } from '../lib/supabase';

export interface RecordedAudioData {
  uri: string;
  durationMs: number;
  durationFormatted: string;
}

export const AudioService = {
  activePlayer: null as AudioPlayer | null,
  activeRecorder: null as AudioRecorder | null,
  recordingStartTime: 0,

  /**
   * Request microphone permission via Expo SDK 57 expo-audio
   */
  async requestPermission(): Promise<boolean> {
    try {
      const response = await requestRecordingPermissionsAsync();
      return response.granted || response.status === 'granted';
    } catch (err) {
      console.warn('requestPermission error:', err);
      return false;
    }
  },

  /**
   * Start recording audio with high quality preset
   */
  async startRecording(): Promise<boolean> {
    try {
      const hasPermission = await this.requestPermission();
      if (!hasPermission) return false;

      // Configure audio session for recording
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      const recorder = new AudioModule.AudioRecorder(RecordingPresets.HIGH_QUALITY);
      await recorder.prepareToRecordAsync();
      recorder.record();

      this.activeRecorder = recorder;
      this.recordingStartTime = Date.now();
      return true;
    } catch (err) {
      console.warn('startRecording error:', err);
      return false;
    }
  },

  /**
   * Stop recording and get file URI + duration
   */
  async stopRecording(): Promise<RecordedAudioData | null> {
    if (!this.activeRecorder) return null;

    try {
      await this.activeRecorder.stop();
      const uri = this.activeRecorder.uri;
      const elapsedMs = Date.now() - this.recordingStartTime;
      this.activeRecorder = null;

      // Reset audio mode to playback
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      if (!uri) return null;

      const durationMs = elapsedMs > 0 ? elapsedMs : 3000;
      const secs = Math.round(durationMs / 1000);
      const mins = Math.floor(secs / 60);
      const remSecs = secs % 60;
      const durationFormatted = `${mins}:${remSecs < 10 ? '0' : ''}${remSecs}`;

      return {
        uri,
        durationMs,
        durationFormatted,
      };
    } catch (err) {
      console.warn('stopRecording error:', err);
      this.activeRecorder = null;
      return null;
    }
  },

  /**
   * Upload recorded audio file to Supabase Storage (voice-notes bucket)
   */
  async uploadVoiceNote(localUri: string, customerId?: string): Promise<string | null> {
    try {
      const response = await fetch(localUri);
      const blob = await response.blob();
      const filename = `${customerId || 'anon'}_${Date.now()}.m4a`;
      const path = `bookings/${filename}`;

      const { data, error } = await supabase.storage
        .from('voice-notes')
        .upload(path, blob, {
          contentType: 'audio/m4a',
          upsert: true,
        });

      if (error) {
        console.warn('Storage upload error:', error.message);
        return localUri; // Fallback to local URI
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('voice-notes')
        .getPublicUrl(data.path);

      return urlData?.publicUrl || localUri;
    } catch (err: any) {
      console.warn('uploadVoiceNote exception:', err.message);
      return localUri;
    }
  },

  /**
   * Play audio sound from local URI or remote URL
   */
  async playSound(
    soundUri: string,
    onFinish?: () => void,
    onStatusUpdate?: (millis: number, duration: number) => void
  ): Promise<boolean> {
    try {
      await this.stopSound();

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      const player = createAudioPlayer(soundUri);

      // Listen for native playback events
      if (typeof (player as any).addListener === 'function') {
        (player as any).addListener('playbackStatusUpdate', (status: any) => {
          if (onStatusUpdate && status) {
            const currentMs = Math.round((status.currentTime || 0) * 1000);
            const totalMs = Math.round((status.duration || 1) * 1000);
            onStatusUpdate(currentMs, totalMs);
          }
          if (status?.didJustFinish) {
            if (onFinish) onFinish();
          }
        });
      }

      player.play();
      this.activePlayer = player;
      return true;
    } catch (err) {
      console.warn('playSound error:', err);
      if (onFinish) onFinish();
      return false;
    }
  },

  /**
   * Stop active audio playback
   */
  async stopSound(): Promise<void> {
    if (this.activePlayer) {
      try {
        this.activePlayer.pause();
        this.activePlayer.remove();
      } catch (err) {
        console.warn('stopSound error:', err);
      }
      this.activePlayer = null;
    }
  },
};
