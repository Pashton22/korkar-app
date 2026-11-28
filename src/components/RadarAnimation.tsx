import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Typography } from '../theme/colors';

interface RadarAnimationProps {
  onMatchFound?: () => void;
  locality?: string;
  serviceName?: string;
}

export const RadarAnimation: React.FC<RadarAnimationProps> = ({
  onMatchFound,
  locality = 'Hayatabad, Peshawar',
  serviceName = 'Electrician',
}) => {
  // 3 concentric radar wave animations
  const waveScale1 = useRef(new Animated.Value(0.4)).current;
  const waveOpacity1 = useRef(new Animated.Value(0.8)).current;

  const waveScale2 = useRef(new Animated.Value(0.4)).current;
  const waveOpacity2 = useRef(new Animated.Value(0.8)).current;

  const waveScale3 = useRef(new Animated.Value(0.4)).current;
  const waveOpacity3 = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    const createWaveLoop = (scaleAnim: Animated.Value, opacityAnim: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(scaleAnim, {
              toValue: 2.8,
              duration: 2600,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
              toValue: 0,
              duration: 2600,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(scaleAnim, {
              toValue: 0.4,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
              toValue: 0.8,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
    };

    const anim1 = createWaveLoop(waveScale1, waveOpacity1, 0);
    const anim2 = createWaveLoop(waveScale2, waveOpacity2, 800);
    const anim3 = createWaveLoop(waveScale3, waveOpacity3, 1600);

    anim1.start();
    anim2.start();
    anim3.start();

    // Live broadcast elapsed counter
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, []);

  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);

  const formatElapsed = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  return (
    <View style={styles.container}>
      {/* Radar Pulse Stage */}
      <View style={styles.radarStage}>
        {/* Ring 1 */}
        <Animated.View
          style={[
            styles.radarRing,
            {
              transform: [{ scale: waveScale1 }],
              opacity: waveOpacity1,
            },
          ]}
        />
        {/* Ring 2 */}
        <Animated.View
          style={[
            styles.radarRing,
            {
              transform: [{ scale: waveScale2 }],
              opacity: waveOpacity2,
            },
          ]}
        />
        {/* Ring 3 */}
        <Animated.View
          style={[
            styles.radarRing,
            {
              transform: [{ scale: waveScale3 }],
              opacity: waveOpacity3,
            },
          ]}
        />

        {/* Center Target Avatar */}
        <View style={styles.centerBadge}>
          <View style={styles.iconCircle}>
            <MaterialIcons name="electrical-services" size={42} color={Colors.primary} />
          </View>

          {/* Verified Badge */}
          <View style={styles.verifiedBadge}>
            <MaterialIcons name="check" size={14} color={Colors.onPrimary} />
          </View>
        </View>
      </View>

      {/* Typography Stack */}
      <View style={styles.textStack}>
        <Text style={styles.radarTitle}>Finding Verified {serviceName}s...</Text>
        <Text style={styles.radarSubtitle}>
          Broadcasting your request to active technicians in {locality}...
        </Text>

        {/* Estimated Time Pill with Live Seconds */}
        <View style={styles.estimatePill}>
          <MaterialIcons name="radar" size={16} color={Colors.primaryFixed} />
          <Text style={styles.estimateText}>
            DISPATCH ACTIVE • {formatElapsed(elapsedSeconds)}
          </Text>
        </View>
      </View>

      {/* Manual Dev Match Action */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onMatchFound}
        style={styles.instantMatchBtn}
      >
        <MaterialIcons name="code" size={18} color={Colors.primary} />
        <Text style={styles.instantMatchText}>Dev Demo: Simulate Worker Match</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  radarStage: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 32,
  },
  radarRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1.5,
    borderColor: Colors.primaryFixed,
    backgroundColor: 'rgba(187, 237, 220, 0.08)',
  },
  centerBadge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.surface,
    borderWidth: 4,
    borderColor: Colors.primaryFixedDim,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: Colors.primaryFixed,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  textStack: {
    alignItems: 'center',
    maxWidth: 320,
    gap: 8,
  },
  radarTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.onPrimary,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  radarSubtitle: {
    fontSize: 14,
    color: Colors.primaryFixedDim,
    textAlign: 'center',
    lineHeight: 20,
  },
  estimatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(56, 103, 90, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(187, 237, 220, 0.3)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: Radius.full,
    marginTop: 14,
  },
  estimateText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.onPrimary,
    letterSpacing: 0.5,
  },
  instantMatchBtn: {
    marginTop: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primaryFixed,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: Radius.full,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  instantMatchText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
});
