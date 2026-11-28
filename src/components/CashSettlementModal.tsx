import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Typography } from '../theme/colors';

interface CashSettlementModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (amount: number) => void;
  defaultAmount?: number;
  customerName?: string;
  serviceName?: string;
}

export const CashSettlementModal: React.FC<CashSettlementModalProps> = ({
  visible,
  onClose,
  onConfirm,
  defaultAmount = 1500,
  customerName = 'Ahmad Shah',
  serviceName = 'AC Deep Cleaning',
}) => {
  const [cashAmount, setCashAmount] = useState(defaultAmount.toString());
  const [isCompleted, setIsCompleted] = useState(false);

  const handleConfirm = () => {
    setIsCompleted(true);
    setTimeout(() => {
      setIsCompleted(false);
      onConfirm(Number(cashAmount) || defaultAmount);
    }, 1200);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          {/* Top Sheet Handle */}
          <View style={styles.handle} />

          {isCompleted ? (
            <View style={styles.successState}>
              <View style={styles.successCircle}>
                <MaterialIcons name="check" size={36} color={Colors.onPrimary} />
              </View>
              <Text style={styles.successTitle}>Job Completed & Paid!</Text>
              <Text style={styles.successSubtitle}>
                PKR {cashAmount} collected in cash from {customerName}
              </Text>
            </View>
          ) : (
            <>
              {/* Header */}
              <View style={styles.headerRow}>
                <View style={styles.headerTitleWrap}>
                  <MaterialIcons name="payments" size={24} color={Colors.secondaryContainer} />
                  <Text style={styles.headerTitle}>Payment Settlement</Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <MaterialIcons name="close" size={20} color={Colors.onSurfaceVariant} />
                </TouchableOpacity>
              </View>

              {/* Job summary pill */}
              <View style={styles.summaryCard}>
                <Text style={styles.summaryService}>{serviceName}</Text>
                <Text style={styles.summaryCustomer}>Customer: {customerName}</Text>
              </View>

              {/* Amount Input */}
              <View style={styles.inputSection}>
                <Text style={styles.inputLabel}>Enter Final Cash Amount Received (PKR)</Text>
                <View style={styles.inputWrap}>
                  <Text style={styles.currencyPrefix}>Rs.</Text>
                  <TextInput
                    style={styles.amountInput}
                    value={cashAmount}
                    onChangeText={setCashAmount}
                    keyboardType="numeric"
                    placeholder="1500"
                    placeholderTextColor={Colors.outlineVariant}
                  />
                </View>
                <Text style={styles.inputHint}>
                  Direct cash exchange. Collect full amount before confirming.
                </Text>
              </View>

              {/* Commission Ledger Breakdown */}
              <View style={styles.ledgerCard}>
                <View style={styles.ledgerRow}>
                  <Text style={styles.ledgerLabel}>Ustad Net Take-Home (90%)</Text>
                  <Text style={styles.ledgerUstadValue}>
                    PKR {Math.round((Number(cashAmount) || defaultAmount) * 0.9)}
                  </Text>
                </View>
                <View style={styles.ledgerRow}>
                  <Text style={styles.ledgerLabel}>Korkar Platform Fee (10%)</Text>
                  <Text style={styles.ledgerFeeValue}>
                    PKR {Math.round((Number(cashAmount) || defaultAmount) * 0.1)}
                  </Text>
                </View>
              </View>

              {/* Settlement Button */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleConfirm}
                style={styles.confirmBtn}
              >
                <MaterialIcons name="check-circle" size={20} color={Colors.onPrimary} />
                <Text style={styles.confirmBtnText}>Confirm Cash Received & Finish Job</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(47, 49, 48, 0.6)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    gap: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 12,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.surfaceContainerHighest,
    alignSelf: 'center',
    marginBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainerLow,
  },
  summaryCard: {
    backgroundColor: Colors.surfaceContainerLow,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
  },
  summaryService: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  summaryCustomer: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  inputSection: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceBright,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    height: 58,
  },
  currencyPrefix: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.outline,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
  },
  inputHint: {
    fontSize: 11,
    color: Colors.outline,
    marginTop: 2,
  },
  ledgerCard: {
    backgroundColor: Colors.surfaceContainerLow,
    padding: 12,
    borderRadius: Radius.md,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
  },
  ledgerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ledgerLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
  },
  ledgerUstadValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#059669',
  },
  ledgerFeeValue: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    height: 52,
    borderRadius: Radius.lg,
    marginTop: 4,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  confirmBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.onPrimary,
  },
  successState: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 12,
  },
  successCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.primary,
  },
  successSubtitle: {
    fontSize: 13,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
  },
});
