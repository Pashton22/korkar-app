import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius } from '../theme/colors';
import { AudioService, RecordedAudioData } from '../services/audioService';

interface VoiceRecorderProps {
  onRecordingComplete?: (recorded: boolean, audioData?: RecordedAudioData) => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onRecordingComplete,
}) => {
  const [recordingState, setRecordingState] = useState<'idle' | 'recording' | 'recorded'>('idle');
  const [seconds, setSeconds] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioData, setAudioData] = useState<RecordedAudioData | null>(null);
  const [playbackProgress, setPlaybackProgress] = useState(0);

  // Animated values for 6 waveform bars
  const wave1 = useRef(new Animated.Value(12)).current;
  const wave2 = useRef(new Animated.Value(24)).current;
  const wave3 = useRef(new Animated.Value(18)).current;
  const wave4 = useRef(new Animated.Value(32)).current;
  const wave5 = useRef(new Animated.Value(16)).current;
  const wave6 = useRef(new Animated.Value(28)).current;

  // Pulse animation for recording badge
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    let waveAnim: Animated.CompositeAnimation;

    if (recordingState === 'recording') {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);

      // Start looping waveform animations
      const createWaveAnimation = (anim: Animated.Value, minH: number, maxH: number, dur: number) => {
        return Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: maxH,
              duration: dur,
              useNativeDriver: false,
            }),
            Animated.timing(anim, {
              toValue: minH,
              duration: dur,
              useNativeDriver: false,
            }),
          ])
        );
      };

      waveAnim = Animated.parallel([
        createWaveAnimation(wave1, 8, 32, 280),
        createWaveAnimation(wave2, 12, 38, 340),
        createWaveAnimation(wave3, 10, 42, 260),
        createWaveAnimation(wave4, 14, 46, 310),
        createWaveAnimation(wave5, 8, 30, 290),
        createWaveAnimation(wave6, 12, 36, 350),
      ]);

      const pulseLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.3,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      );

      waveAnim.start();
      pulseLoop.start();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [recordingState]);

  // Clean up sound on unmount
  useEffect(() => {
    return () => {
      AudioService.stopSound();
    };
  }, []);

  const handleStartRecording = async () => {
    setSeconds(0);
    const started = await AudioService.startRecording();
    if (started) {
      setRecordingState('recording');
    } else {
      Alert.alert(
        'Microphone Permission',
        'Please allow microphone access to record your repair details in Pashto or Urdu.'
      );
    }
  };

  const handleStopRecording = async () => {
    const data = await AudioService.stopRecording();
    if (data) {
      setAudioData(data);
      setRecordingState('recorded');
      setIsPlaying(false);
      if (onRecordingComplete) onRecordingComplete(true, data);
    } else {
      setRecordingState('idle');
      if (onRecordingComplete) onRecordingComplete(false);
    }
  };

  const handleTogglePlay = async () => {
    if (!audioData?.uri) return;

    if (isPlaying) {
      await AudioService.stopSound();
      setIsPlaying(false);
      setPlaybackProgress(0);
    } else {
      setIsPlaying(true);
      await AudioService.playSound(
        audioData.uri,
        () => {
          setIsPlaying(false);
          setPlaybackProgress(1);
          setTimeout(() => setPlaybackProgress(0), 500);
        },
        (pos, dur) => {
          setPlaybackProgress(dur > 0 ? pos / dur : 0);
        }
      );
    }
  };

  const handleReset = async () => {
    await AudioService.stopSound();
    setRecordingState('idle');
    setSeconds(0);
    setIsPlaying(false);
    setAudioData(null);
    setPlaybackProgress(0);
    if (onRecordingComplete) onRecordingComplete(false);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${mins}:${remSecs < 10 ? '0' : ''}${remSecs}`;
  };

  if (recordingState === 'idle') {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handleStartRecording}
        style={styles.idleContainer}
      >
        <View style={styles.micCircle}>
          <MaterialIcons name="mic" size={26} color={Colors.onPrimaryContainer} />
        </View>
        <View style={styles.idleTextWrap}>
          <Text style={styles.idleTitle}>Tap to Record Voice Note</Text>
          <Text style={styles.idleSubtitle}>
            Fastest way to explain issues in Pashto or Urdu
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  if (recordingState === 'recording') {
    return (
      <View style={styles.recordingContainer}>
        {/* Animated Sound Waves */}
        <View style={styles.waveRow}>
          {[wave1, wave2, wave3, wave4, wave5, wave6].map((anim, idx) => (
            <Animated.View
              key={idx}
              style={[
                styles.waveBar,
                { height: anim },
              ]}
            />
          ))}
        </View>

        {/* Live Timer and Pulse */}
        <View style={styles.timerRow}>
          <Animated.View style={[styles.redDot, { opacity: pulseAnim }]} />
          <Text style={styles.timerText}>{formatTime(seconds)}</Text>
          <Text style={styles.recordingLabel}>Recording Voice Note...</Text>
        </View>

        {/* Stop Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleStopRecording}
          style={styles.stopBtn}
        >
          <MaterialIcons name="stop" size={18} color={Colors.onErrorContainer} />
          <Text style={styles.stopBtnText}>Stop & Attach</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Recorded state with functional playback
  return (
    <View style={styles.recordedContainer}>
      <View style={styles.recordedTop}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleTogglePlay}
          style={styles.playBtn}
        >
          <MaterialIcons
            name={isPlaying ? 'pause' : 'play-arrow'}
            size={24}
            color={Colors.onPrimary}
          />
        </TouchableOpacity>

        <View style={styles.audioTrackWrap}>
          <Text style={styles.recordedTitle}>
            Voice Note ({audioData?.durationFormatted || formatTime(seconds)})
          </Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.max(10, Math.min(100, Math.round(playbackProgress * 100)))}%`,
                },
              ]}
            />
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleReset}
          style={styles.deleteBtn}
        >
          <MaterialIcons name="delete-outline" size={20} color={Colors.error} />
        </TouchableOpacity>
      </View>

      <Text style={styles.readyNote}>
        ✓ Voice note attached. Technicians will listen before arriving.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  idleContainer: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 55, 44, 0.18)',
    borderStyle: 'dashed',
    borderRadius: Radius.lg,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  micCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  idleTextWrap: {
    alignItems: 'center',
  },
  idleTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  idleSubtitle: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  recordingContainer: {
    backgroundColor: Colors.errorContainer,
    borderRadius: Radius.lg,
    padding: 16,
    alignItems: 'center',
    gap: 12,
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 46,
    gap: 6,
  },
  waveBar: {
    width: 6,
    borderRadius: 3,
    backgroundColor: Colors.onErrorContainer,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  redDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.error,
  },
  timerText: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.onErrorContainer,
    fontVariant: ['tabular-nums'],
  },
  recordingLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.onErrorContainer,
  },
  stopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.onErrorContainer,
  },
  stopBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.onErrorContainer,
  },
  recordedContainer: {
    backgroundColor: Colors.primaryContainer,
    borderRadius: Radius.lg,
    padding: 14,
    gap: 8,
  },
  recordedTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  playBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  audioTrackWrap: {
    flex: 1,
    gap: 6,
  },
  recordedTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.onPrimaryContainer,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(0, 32, 24, 0.15)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyNote: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primary,
    textAlign: 'center',
  },
});
