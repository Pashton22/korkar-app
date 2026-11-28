import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../theme/colors';
import { RadarAnimation } from '../../components/RadarAnimation';
import { SupabaseService } from '../../services/supabaseService';

interface RadarScreenProps {
  bookingId?: string;
  onCancel: () => void;
  onMatched: (technicianInfo?: any) => void;
  onSwitchToWorker?: () => void;
  locality?: string;
  serviceName?: string;
}

export const RadarScreen: React.FC<RadarScreenProps> = ({
  bookingId,
  onCancel,
  onMatched,
  onSwitchToWorker,
  locality = 'Hayatabad, Peshawar',
  serviceName = 'Electrician',
}) => {
  useEffect(() => {
    if (!bookingId) return;

    // Listen for real-time status changes from Supabase
    const unsubscribe = SupabaseService.subscribeToBooking(bookingId, (updatedBooking) => {
      if (updatedBooking.status === 'accepted') {
        onMatched(updatedBooking);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [bookingId]);

  const handleSimulateMatch = async () => {
    if (bookingId) {
      await SupabaseService.acceptJob(bookingId);
    }
    onMatched();
  };

  return (
    <View style={styles.container}>
      {/* Top Header with Back & Worker Mode Quick Switch */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onCancel}
          style={styles.backBtn}
        >
          <MaterialIcons name="arrow-back" size={24} color={Colors.onPrimary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Live Matching</Text>

        {onSwitchToWorker && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onSwitchToWorker}
            style={styles.workerToggleBtn}
          >
            <MaterialIcons name="engineering" size={14} color={Colors.primary} />
            <Text style={styles.workerToggleText}>Worker Mode</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Radar Animation Area */}
      <View style={styles.radarContent}>
        <RadarAnimation
          locality={locality}
          serviceName={serviceName}
          onMatchFound={handleSimulateMatch}
        />
      </View>

      {/* Bottom Action Area */}
      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onCancel}
          style={styles.cancelBtn}
        >
          <Text style={styles.cancelBtnText}>Cancel Request</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.onPrimary,
  },
  workerToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryContainer,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    gap: 4,
  },
  workerToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  radarContent: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: Spacing.marginMobile,
    paddingBottom: 24,
    paddingTop: 10,
    gap: 10,
  },
  instantMatchBtn: {
    height: 48,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  instantMatchText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  cancelBtn: {
    height: 46,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(187, 237, 220, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryContainer,
  },
});
