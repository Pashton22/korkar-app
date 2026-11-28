import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../theme/colors';
import { DEFAULT_TECHNICIAN } from '../../data/mockData';
import { Technician } from '../../types';
import { SupabaseService } from '../../services/supabaseService';

interface AssignedScreenProps {
  bookingId?: string;
  technician?: Technician;
  serviceName?: string;
  address?: string;
  onDone: () => void;
}

export const AssignedScreen: React.FC<AssignedScreenProps> = ({
  bookingId,
  technician = DEFAULT_TECHNICIAN,
  serviceName = 'Wiring & Switchboard Repair',
  address = 'Sector F-3, Phase 6, Hayatabad, Peshawar',
  onDone,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0); // 0: Assigned, 1: Arrived, 2: Working, 3: Completed

  const steps = ['Assigned', 'Arrived', 'Working', 'Completed'];

  // Subscribe to live technician progress updates from Supabase
  useEffect(() => {
    if (!bookingId) return;

    const unsubscribe = SupabaseService.subscribeToBooking(bookingId, (updated) => {
      if (updated.status === 'arrived') {
        setCurrentStep(1);
      } else if (updated.status === 'working') {
        setCurrentStep(2);
      } else if (updated.status === 'completed') {
        setCurrentStep(3);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [bookingId]);

  const handleWhatsApp = async () => {
    const rawDigits = (technician.whatsapp || technician.phone).replace(/[^0-9]/g, '');
    const cleanPhone = rawDigits.startsWith('92')
      ? rawDigits
      : rawDigits.startsWith('0')
      ? `92${rawDigits.substring(1)}`
      : `92${rawDigits}`;
    const text = encodeURIComponent(
      `Assalam-o-Alaikum ${technician.name}, I booked you on Korkar for ${serviceName} at ${address}.`
    );
    const url = `https://wa.me/${cleanPhone}?text=${text}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('WhatsApp Connect', `Connecting with ${technician.name} (${technician.phone})`);
    }
  };

  const handleCall = async () => {
    const cleanPhone = technician.phone.replace(/[^0-9+]/g, '');
    const url = `tel:${cleanPhone}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Direct Call', `Calling ${technician.name} at ${technician.phone}`);
    }
  };

  const advanceStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onDone();
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Progress Stepper */}
      <View style={styles.stepperCard}>
        <View style={styles.stepperTrack}>
          <View
            style={[
              styles.stepperTrackProgress,
              { width: `${(currentStep / (steps.length - 1)) * 100}%` },
            ]}
          />
        </View>

        <View style={styles.stepperSteps}>
          {steps.map((step, idx) => {
            const isCompleted = idx < currentStep;
            const isCurrent = idx === currentStep;

            return (
              <View key={step} style={styles.stepItem}>
                <View
                  style={[
                    styles.stepCircle,
                    isCompleted && styles.stepCircleCompleted,
                    isCurrent && styles.stepCircleCurrent,
                  ]}
                >
                  {isCompleted ? (
                    <MaterialIcons name="check" size={14} color={Colors.onPrimary} />
                  ) : (
                    <Text
                      style={[
                        styles.stepNum,
                        isCurrent && styles.stepNumCurrent,
                      ]}
                    >
                      {idx + 1}
                    </Text>
                  )}
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    isCurrent && styles.stepLabelCurrent,
                    isCompleted && styles.stepLabelCompleted,
                  ]}
                >
                  {step}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Technician Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarWrap}>
          <Image
            source={{ uri: technician.avatarUrl }}
            style={styles.avatar}
          />
          <View style={styles.verifiedBadge}>
            <MaterialIcons name="verified" size={16} color={Colors.onPrimary} />
          </View>
        </View>

        <Text style={styles.techName}>{technician.name}</Text>
        
        <View style={styles.ratingRow}>
          <Text style={styles.techSpecialty}>{technician.specialty}</Text>
          <Text style={styles.dot}>•</Text>
          <MaterialIcons name="star" size={16} color={Colors.secondaryContainer} />
          <Text style={styles.ratingText}>
            {technician.rating} ({technician.completedJobs} jobs)
          </Text>
        </View>

        <View style={styles.vehiclePill}>
          <MaterialIcons name="directions-car" size={14} color={Colors.primary} />
          <Text style={styles.vehicleText}>{technician.vehicle}</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleWhatsApp}
            style={styles.whatsappBtn}
          >
            <MaterialIcons name="chat" size={18} color={Colors.onPrimary} />
            <Text style={styles.whatsappBtnText}>WhatsApp</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleCall}
            style={styles.callBtn}
          >
            <MaterialIcons name="call" size={18} color={Colors.primary} />
            <Text style={styles.callBtnText}>Call Direct</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Job Details Card */}
      <View style={styles.detailsCard}>
        <Text style={styles.detailsHeader}>Job Details</Text>

        <View style={styles.detailRow}>
          <MaterialIcons name="home-repair-service" size={20} color={Colors.onSurfaceVariant} />
          <View style={styles.detailTextWrap}>
            <Text style={styles.detailLabel}>SERVICE</Text>
            <Text style={styles.detailValue}>{serviceName}</Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.detailRow}>
          <MaterialIcons name="location-on" size={20} color={Colors.onSurfaceVariant} />
          <View style={styles.detailTextWrap}>
            <Text style={styles.detailLabel}>ADDRESS</Text>
            <Text style={styles.detailValue}>{address}</Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.detailRow}>
          <MaterialIcons name="payments" size={20} color={Colors.onSurfaceVariant} />
          <View style={styles.detailTextWrap}>
            <Text style={styles.detailLabel}>PAYMENT</Text>
            <Text style={styles.detailValue}>Cash upon completion (PKR 500 inspection)</Text>
          </View>
        </View>
      </View>

      {/* Live Simulation Step Trigger */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={advanceStep}
        style={styles.simStepBtn}
      >
        <MaterialIcons name="update" size={18} color={Colors.onPrimary} />
        <Text style={styles.simStepBtnText}>
          {currentStep < 3 ? `Simulate Next State (${steps[currentStep + 1]})` : 'Return to Home'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: 14,
    paddingBottom: 32,
    gap: 14,
  },
  stepperCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    position: 'relative',
  },
  stepperTrack: {
    position: 'absolute',
    top: 28,
    left: 40,
    right: 40,
    height: 2,
    backgroundColor: Colors.surfaceContainerHigh,
    zIndex: 1,
  },
  stepperTrackProgress: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  stepperSteps: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  stepItem: {
    alignItems: 'center',
    width: 60,
  },
  stepCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.surfaceContainerHigh,
    borderWidth: 2,
    borderColor: Colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  stepCircleCompleted: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stepCircleCurrent: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderColor: Colors.primary,
    borderWidth: 2.5,
  },
  stepNum: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.onSurfaceVariant,
  },
  stepNumCurrent: {
    color: Colors.primary,
  },
  stepLabel: {
    fontSize: 10,
    color: Colors.onSurfaceVariant,
    fontWeight: '600',
  },
  stepLabelCurrent: {
    color: Colors.primary,
    fontWeight: '700',
  },
  stepLabelCompleted: {
    color: Colors.primary,
  },
  profileCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    gap: 8,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 4,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: Colors.surfaceContainer,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.surfaceContainerLowest,
  },
  techName: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.primary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  techSpecialty: {
    fontSize: 13,
    color: Colors.onSurfaceVariant,
    fontWeight: '500',
  },
  dot: {
    color: Colors.outline,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.onSurface,
  },
  vehiclePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceContainerLow,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: Radius.full,
    marginTop: 2,
  },
  vehicleText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
    marginTop: 12,
  },
  whatsappBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.success,
    height: 46,
    borderRadius: Radius.md,
  },
  whatsappBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.onPrimary,
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceContainerLowest,
  },
  callBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  detailsCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: 10,
  },
  detailsHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceVariant,
    paddingBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  detailTextWrap: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.onSurfaceVariant,
    letterSpacing: 0.6,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.onSurface,
    marginTop: 2,
  },
  cardDivider: {
    height: 1,
    backgroundColor: Colors.surfaceContainerLow,
  },
  simStepBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primaryContainer,
    height: 48,
    borderRadius: Radius.lg,
    marginTop: 4,
  },
  simStepBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.onPrimary,
  },
});
