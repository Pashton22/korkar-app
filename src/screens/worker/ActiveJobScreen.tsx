import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../theme/colors';
import { ActiveJob } from '../../types';
import { INITIAL_ACTIVE_JOB } from '../../data/mockData';
import { CashSettlementModal } from '../../components/CashSettlementModal';
import { SupabaseService } from '../../services/supabaseService';

interface ActiveJobScreenProps {
  job?: ActiveJob;
  onJobFinished: () => void;
  onBack: () => void;
}

export const ActiveJobScreen: React.FC<ActiveJobScreenProps> = ({
  job = INITIAL_ACTIVE_JOB,
  onJobFinished,
  onBack,
}) => {
  const [jobState, setJobState] = useState<'on_way' | 'arrived' | 'completed'>('on_way');
  const [isSettlementModalOpen, setIsSettlementModalOpen] = useState(false);

  const handleOpenMaps = async () => {
    const destination = encodeURIComponent(job.fullAddress);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Navigation', `Address: ${job.fullAddress}`);
    }
  };

  const handleWhatsApp = async () => {
    const rawDigits = (job.phone || '+923001234567').replace(/[^0-9]/g, '');
    const cleanPhone = rawDigits.startsWith('92')
      ? rawDigits
      : rawDigits.startsWith('0')
      ? `92${rawDigits.substring(1)}`
      : `92${rawDigits}`;
    const text = encodeURIComponent(
      `Assalam-o-Alaikum ${job.customerName}, I am your assigned technician from Korkar. I am en route to ${job.locality}.`
    );
    const url = `https://wa.me/${cleanPhone}?text=${text}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('WhatsApp Customer', `Connecting with ${job.customerName}`);
    }
  };

  const handleArrived = async () => {
    setJobState('arrived');
    await SupabaseService.updateJobStatus(job.id, 'arrived');
  };

  const handleCompleteWork = () => {
    setIsSettlementModalOpen(true);
  };

  const handleConfirmSettlement = async (amount: number) => {
    setIsSettlementModalOpen(false);
    setJobState('completed');
    await SupabaseService.completeJobWithSettlement(job.id, amount);
    setTimeout(() => {
      onJobFinished();
    }, 800);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Header Pill */}
        <View style={styles.statusBanner}>
          <View style={styles.statusLeft}>
            <View style={styles.pulseDot} />
            <Text style={styles.statusText}>
              {jobState === 'on_way' ? 'EN ROUTE TO CUSTOMER' : 'AT LOCATION (WORKING)'}
            </Text>
          </View>
          <Text style={styles.jobIdText}>#{job.id}</Text>
        </View>

        {/* Customer & Location Card */}
        <View style={styles.customerCard}>
          <View style={styles.customerHeader}>
            <View style={styles.avatarCircle}>
              <MaterialIcons name="person" size={24} color={Colors.onPrimaryContainer} />
            </View>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>{job.customerName}</Text>
              <Text style={styles.customerAddress}>{job.fullAddress}</Text>
            </View>
          </View>

          {/* Map Preview Mockup */}
          <View style={styles.mapMockup}>
            {/* Street grid representation */}
            <View style={styles.mapGridLine1} />
            <View style={styles.mapGridLine2} />
            <View style={styles.mapGridLine3} />
            
            <View style={styles.mapPinWrap}>
              <MaterialIcons name="location-on" size={32} color={Colors.primary} />
              <View style={styles.mapPinPill}>
                <Text style={styles.mapPinText}>Hayatabad Sector B-1</Text>
              </View>
            </View>
          </View>

          {/* Action Triggers */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleOpenMaps}
              style={styles.actionBtn}
            >
              <MaterialIcons name="directions" size={18} color={Colors.primary} />
              <Text style={styles.actionBtnText}>Open in Maps</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleWhatsApp}
              style={styles.actionBtn}
            >
              <MaterialIcons name="chat" size={18} color={Colors.primary} />
              <Text style={styles.actionBtnText}>WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Task Details Card */}
        <View style={styles.detailsCard}>
          <View style={styles.detailsHeaderRow}>
            <MaterialIcons name="build" size={18} color={Colors.primary} />
            <Text style={styles.detailsHeaderTitle}>Task Requirements</Text>
          </View>

          <View style={styles.detailsGrid}>
            <View style={styles.detailsGridItem}>
              <Text style={styles.gridLabel}>SERVICE TYPE</Text>
              <Text style={styles.gridValue}>{job.serviceType}</Text>
            </View>

            <View style={styles.detailsGridItem}>
              <Text style={styles.gridLabel}>SCHEDULED</Text>
              <Text style={styles.gridValue}>{job.scheduledTime}</Text>
            </View>
          </View>
        </View>

        {/* Task Checklist */}
        <View style={styles.checklistCard}>
          <Text style={styles.checklistTitle}>Field Procedure Checklist</Text>

          <View style={styles.checklistItem}>
            <MaterialIcons
              name={jobState !== 'on_way' ? 'check-box' : 'check-box-outline-blank'}
              size={20}
              color={jobState !== 'on_way' ? Colors.success : Colors.outline}
            />
            <Text style={styles.checklistText}>1. Inspect equipment & explain diagnosis to customer</Text>
          </View>

          <View style={styles.checklistItem}>
            <MaterialIcons
              name={jobState === 'completed' ? 'check-box' : 'check-box-outline-blank'}
              size={20}
              color={jobState === 'completed' ? Colors.success : Colors.outline}
            />
            <Text style={styles.checklistText}>2. Perform work with safety protocols</Text>
          </View>

          <View style={styles.checklistItem}>
            <MaterialIcons
              name="check-box-outline-blank"
              size={20}
              color={Colors.outline}
            />
            <Text style={styles.checklistText}>3. Collect PKR {job.totalAmount} cash and issue completion</Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View style={styles.stickyFooter}>
        {jobState === 'on_way' ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleArrived}
            style={styles.arriveBtn}
          >
            <MaterialIcons name="location-on" size={20} color={Colors.onPrimary} />
            <Text style={styles.arriveBtnText}>Mark as Arrived at Location</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleCompleteWork}
            style={styles.completeBtn}
          >
            <MaterialIcons name="check-circle" size={20} color={Colors.onSecondaryContainer} />
            <Text style={styles.completeBtnText}>Mark Work Completed</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Settlement Bottom Sheet Modal */}
      <CashSettlementModal
        visible={isSettlementModalOpen}
        onClose={() => setIsSettlementModalOpen(false)}
        onConfirm={handleConfirmSettlement}
        defaultAmount={job.totalAmount}
        customerName={job.customerName}
        serviceName={job.serviceType}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: 14,
    paddingBottom: 90,
    gap: 14,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.full,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.secondaryContainer,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  jobIdText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.onSurfaceVariant,
  },
  customerCard: {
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
    gap: 12,
  },
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.primary,
  },
  customerAddress: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    lineHeight: 18,
    marginTop: 2,
  },
  mapMockup: {
    height: 120,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHigh,
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapGridLine1: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 35,
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  mapGridLine2: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 80,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  mapGridLine3: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 80,
    width: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  mapPinWrap: {
    alignItems: 'center',
    zIndex: 2,
  },
  mapPinPill: {
    backgroundColor: Colors.primary,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Radius.full,
    marginTop: -4,
  },
  mapPinText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.onPrimary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.surfaceContainerLowest,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  detailsCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    gap: 12,
  },
  detailsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailsHeaderTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  detailsGridItem: {
    flex: 1,
  },
  gridLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.onSurfaceVariant,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  gridValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.onSurface,
  },
  checklistCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    gap: 10,
  },
  checklistTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  checklistText: {
    flex: 1,
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    lineHeight: 18,
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surfaceContainerLowest,
    paddingHorizontal: Spacing.marginMobile,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceContainerHighest,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  arriveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    height: 52,
    borderRadius: Radius.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  arriveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.onPrimary,
  },
  completeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.secondaryContainer,
    height: 52,
    borderRadius: Radius.lg,
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  completeBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.onSecondaryContainer,
  },
});
