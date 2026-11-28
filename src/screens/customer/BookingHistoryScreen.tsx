import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../theme/colors';
import { useTranslation } from '../../i18n/translations';

interface HistoryItem {
  id: string;
  serviceName: string;
  serviceCategory: string;
  date: string;
  locality: string;
  technicianName: string;
  inspectionFee: number;
  laborFee: number;
  totalAmount: number;
  status: 'completed' | 'in_progress' | 'cancelled';
  rating?: number;
}

const PAST_BOOKINGS: HistoryItem[] = [
  {
    id: 'BK-9821',
    serviceName: 'Distribution Box Breaker Replacement',
    serviceCategory: 'Electrician',
    date: 'Yesterday, 3:30 PM',
    locality: 'Sector F-3, Phase 6, Hayatabad',
    technicianName: 'Tariq Khan (TEVTA Pro)',
    inspectionFee: 500,
    laborFee: 1500,
    totalAmount: 2000,
    status: 'completed',
    rating: 5,
  },
  {
    id: 'BK-8742',
    serviceName: 'Inverter AC Gas Refill & Deep Wash',
    serviceCategory: 'AC Repair',
    date: '12 Sep 2026',
    locality: 'University Town, Peshawar',
    technicianName: 'Ahmad Shah',
    inspectionFee: 500,
    laborFee: 2500,
    totalAmount: 3000,
    status: 'completed',
    rating: 4.8,
  },
  {
    id: 'BK-6510',
    serviceName: 'Main Line Water Motor Seal Fix',
    serviceCategory: 'Plumber',
    date: '28 Aug 2026',
    locality: 'Warsak Road, Peshawar',
    technicianName: 'Gulzar Ahmad',
    inspectionFee: 500,
    laborFee: 1000,
    totalAmount: 1500,
    status: 'completed',
    rating: 5,
  },
];

interface BookingHistoryScreenProps {
  currentActiveBooking?: any;
  onTrackActiveBooking?: () => void;
  onRebookService?: (serviceCategory: string) => void;
}

export const BookingHistoryScreen: React.FC<BookingHistoryScreenProps> = ({
  currentActiveBooking,
  onTrackActiveBooking,
  onRebookService,
}) => {
  const { t } = useTranslation();
  const [selectedReceipt, setSelectedReceipt] = useState<HistoryItem | null>(null);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Active Booking Card if present */}
      {currentActiveBooking && (
        <View style={styles.activeSection}>
          <View style={styles.activeHeader}>
            <View style={styles.pulseDot} />
            <Text style={styles.activeHeading}>Active Ongoing Job</Text>
          </View>
          <View style={styles.activeCard}>
            <View style={styles.activeCardTop}>
              <View>
                <Text style={styles.activeService}>
                  {currentActiveBooking.service || 'Electrician Repair'}
                </Text>
                <Text style={styles.activeLocality}>
                  {currentActiveBooking.locality || 'Hayatabad, Peshawar'}
                </Text>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>
                  {currentActiveBooking.status?.toUpperCase() || 'ASSIGNED'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.trackBtn}
              activeOpacity={0.8}
              onPress={onTrackActiveBooking}
            >
              <MaterialIcons name="navigation" size={18} color={Colors.surface} />
              <Text style={styles.trackBtnText}>Track Ustad & Live Progress</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Past Completed Bookings */}
      <View style={styles.historySection}>
        <Text style={styles.historyHeading}>Past Jobs & Receipts</Text>

        {PAST_BOOKINGS.map((item) => (
          <View key={item.id} style={styles.bookingCard}>
            <View style={styles.cardHeader}>
              <View style={styles.serviceCategoryRow}>
                <View style={styles.serviceIconWrapper}>
                  <MaterialIcons
                    name={
                      item.serviceCategory === 'Electrician'
                        ? 'bolt'
                        : item.serviceCategory === 'AC Repair'
                        ? 'ac-unit'
                        : 'plumbing'
                    }
                    size={20}
                    color={Colors.primary}
                  />
                </View>
                <View>
                  <Text style={styles.serviceName}>{item.serviceName}</Text>
                  <Text style={styles.bookingDate}>{item.date}</Text>
                </View>
              </View>
              <Text style={styles.totalPrice}>PKR {item.totalAmount}</Text>
            </View>

            <View style={styles.localityContainer}>
              <MaterialIcons name="location-on" size={14} color={Colors.onSurfaceVariant} />
              <Text style={styles.localityText}>{item.locality}</Text>
            </View>

            <View style={styles.techRow}>
              <Text style={styles.techText}>Ustad: {item.technicianName}</Text>
              {item.rating && (
                <View style={styles.ratingBadge}>
                  <MaterialIcons name="star" size={14} color="#F59E0B" />
                  <Text style={styles.ratingText}>{item.rating}</Text>
                </View>
              )}
            </View>

            <View style={styles.cardActions}>
              <TouchableOpacity
                style={styles.receiptBtn}
                activeOpacity={0.7}
                onPress={() => setSelectedReceipt(item)}
              >
                <MaterialIcons name="receipt-long" size={16} color={Colors.primary} />
                <Text style={styles.receiptBtnText}>View Receipt</Text>
              </TouchableOpacity>

              {onRebookService && (
                <TouchableOpacity
                  style={styles.rebookBtn}
                  activeOpacity={0.7}
                  onPress={() => onRebookService(item.serviceCategory)}
                >
                  <MaterialIcons name="refresh" size={16} color={Colors.primary} />
                  <Text style={styles.rebookBtnText}>Book Again</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>

      {/* Invoice Breakdown Modal */}
      <Modal
        visible={!!selectedReceipt}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedReceipt(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tax Invoice & Receipt</Text>
              <TouchableOpacity onPress={() => setSelectedReceipt(null)}>
                <MaterialIcons name="close" size={22} color={Colors.onSurfaceVariant} />
              </TouchableOpacity>
            </View>

            {selectedReceipt && (
              <View style={styles.invoiceBody}>
                <View style={styles.invoiceMeta}>
                  <Text style={styles.invoiceBookingId}>Booking #{selectedReceipt.id}</Text>
                  <Text style={styles.invoiceDate}>{selectedReceipt.date}</Text>
                </View>

                <View style={styles.invoiceDivider} />

                <View style={styles.invoiceRow}>
                  <Text style={styles.invoiceItemName}>Peshawar Base Inspection Fee</Text>
                  <Text style={styles.invoiceItemPrice}>PKR {selectedReceipt.inspectionFee}</Text>
                </View>

                <View style={styles.invoiceRow}>
                  <Text style={styles.invoiceItemName}>Labor & Technical Repair</Text>
                  <Text style={styles.invoiceItemPrice}>PKR {selectedReceipt.laborFee}</Text>
                </View>

                <View style={styles.invoiceDivider} />

                <View style={[styles.invoiceRow, styles.invoiceTotalRow]}>
                  <Text style={styles.invoiceTotalLabel}>Total Cash Paid</Text>
                  <Text style={styles.invoiceTotalValue}>PKR {selectedReceipt.totalAmount}</Text>
                </View>

                <View style={styles.paidBadge}>
                  <MaterialIcons name="check-circle" size={18} color={Colors.primary} />
                  <Text style={styles.paidBadgeText}>Settled via Direct Cash</Text>
                </View>

                <Text style={styles.invoiceFootnote}>
                  Standard KPK Consumer 7-day workmanship warranty applies.
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: 40,
  },
  activeSection: {
    marginBottom: Spacing.lg,
  },
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
    gap: 8,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  activeHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: '#10B981',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  activeCard: {
    backgroundColor: Colors.primaryContainer,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  activeCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  activeService: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
  },
  activeLocality: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.surface,
  },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: Radius.md,
    gap: 8,
  },
  trackBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.surface,
  },
  historySection: {},
  historyHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  bookingCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  serviceCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  serviceIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.onSurface,
  },
  bookingDate: {
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    marginTop: 1,
  },
  totalPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.primary,
    marginLeft: 8,
  },
  localityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    gap: 4,
  },
  localityText: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  techRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceContainerHighest,
  },
  techText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.onSurface,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.onSurface,
  },
  cardActions: {
    flexDirection: 'row',
    marginTop: Spacing.sm,
    gap: 10,
  },
  receiptBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceContainerLow,
    gap: 4,
  },
  receiptBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  rebookBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryContainer,
    gap: 4,
  },
  rebookBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 32, 24, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
  },
  invoiceBody: {},
  invoiceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  invoiceBookingId: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.onSurface,
  },
  invoiceDate: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  invoiceDivider: {
    height: 1,
    backgroundColor: Colors.surfaceContainerHighest,
    marginVertical: 10,
  },
  invoiceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  invoiceItemName: {
    fontSize: 13,
    color: Colors.onSurfaceVariant,
  },
  invoiceItemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.onSurface,
  },
  invoiceTotalRow: {
    marginTop: 8,
  },
  invoiceTotalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.primary,
  },
  invoiceTotalValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryContainer,
    padding: 10,
    borderRadius: Radius.md,
    marginTop: 16,
    gap: 8,
  },
  paidBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  invoiceFootnote: {
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 12,
  },
});
