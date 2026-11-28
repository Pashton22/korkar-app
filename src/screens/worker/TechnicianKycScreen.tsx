import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../theme/colors';
import { UserProfile } from '../../types';

interface TechnicianKycScreenProps {
  profile: UserProfile | null;
  onBack: () => void;
  onKycSubmitted: (kycData: any) => void;
}

export const TechnicianKycScreen: React.FC<TechnicianKycScreenProps> = ({
  profile,
  onBack,
  onKycSubmitted,
}) => {
  const [cnic, setCnic] = useState('17301-8924153-1');
  const [tradeLicense, setTradeLicense] = useState('TEVTA-ELEC-2024-981');
  const [vehicleNumber, setVehicleNumber] = useState(profile?.vehicle || 'CD-70 (PR-4521)');
  const [jazzCashPhone, setJazzCashPhone] = useState(profile?.phone || '+92 312 9876543');
  const [cnicFrontUploaded, setCnicFrontUploaded] = useState(true);
  const [cnicBackUploaded, setCnicBackUploaded] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    if (cnic.length < 13) {
      Alert.alert('Invalid CNIC', 'Please enter a valid 13-digit Pakistani CNIC number.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Credentials Submitted',
        'Your KP-TEVTA trade credentials and CNIC are verified. Your priority Ustad badge is active!',
        [
          {
            text: 'Return to Leads',
            onPress: () => {
              onKycSubmitted({
                cnic,
                tradeLicense,
                vehicleNumber,
                jazzCashPhone,
                status: 'verified',
              });
            },
          },
        ]
      );
    }, 800);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Top Banner */}
      <View style={styles.banner}>
        <View style={styles.badgeIcon}>
          <MaterialIcons name="verified-user" size={32} color={Colors.primary} />
        </View>
        <Text style={styles.bannerTitle}>KP-TEVTA Technician Verification</Text>
        <Text style={styles.bannerDesc}>
          Verified Ustads receive 3x more bookings, direct homeowner trust, and instant cash settlement rights across Peshawar.
        </Text>
      </View>

      {/* CNIC Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pakistani National ID (CNIC)</Text>
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>13-Digit CNIC Number</Text>
          <View style={styles.inputWrapper}>
            <MaterialIcons name="badge" size={20} color={Colors.primary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="17301-XXXXXXX-X"
              value={cnic}
              onChangeText={setCnic}
              keyboardType="numeric"
            />
          </View>

          {/* Photo Upload Rows */}
          <View style={styles.uploadRow}>
            <TouchableOpacity
              style={[styles.uploadBox, cnicFrontUploaded && styles.uploadBoxDone]}
              activeOpacity={0.7}
              onPress={() => setCnicFrontUploaded(!cnicFrontUploaded)}
            >
              <MaterialIcons
                name={cnicFrontUploaded ? 'check-circle' : 'add-photo-alternate'}
                size={24}
                color={cnicFrontUploaded ? Colors.primary : Colors.onSurfaceVariant}
              />
              <Text
                style={[
                  styles.uploadText,
                  cnicFrontUploaded && styles.uploadTextDone,
                ]}
              >
                {cnicFrontUploaded ? 'CNIC Front Attached' : 'Attach Front'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.uploadBox, cnicBackUploaded && styles.uploadBoxDone]}
              activeOpacity={0.7}
              onPress={() => setCnicBackUploaded(!cnicBackUploaded)}
            >
              <MaterialIcons
                name={cnicBackUploaded ? 'check-circle' : 'add-photo-alternate'}
                size={24}
                color={cnicBackUploaded ? Colors.primary : Colors.onSurfaceVariant}
              />
              <Text
                style={[
                  styles.uploadText,
                  cnicBackUploaded && styles.uploadTextDone,
                ]}
              >
                {cnicBackUploaded ? 'CNIC Back Attached' : 'Attach Back'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Vocational / Trade Certificate */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Trade Certification (Optional / Preferred)</Text>
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>KP-TEVTA / Apprenticeship Number</Text>
          <View style={styles.inputWrapper}>
            <MaterialIcons name="school" size={20} color={Colors.primary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="e.g. TEVTA-ELEC-2024-XXXX"
              value={tradeLicense}
              onChangeText={setTradeLicense}
              autoCapitalize="characters"
            />
          </View>
        </View>
      </View>

      {/* Vehicle Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Transport & Travel</Text>
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Motorcycle / Tool Transport Number</Text>
          <View style={styles.inputWrapper}>
            <MaterialIcons name="two-wheeler" size={20} color={Colors.primary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="e.g. Honda CD-70 (PR-1234)"
              value={vehicleNumber}
              onChangeText={setVehicleNumber}
            />
          </View>
        </View>
      </View>

      {/* Payout & Settlement Mobile Wallet */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>JazzCash / EasyPaisa Wallet</Text>
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Settlement Mobile Phone Number</Text>
          <View style={styles.inputWrapper}>
            <MaterialIcons name="account-balance-wallet" size={20} color={Colors.primary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="+92 3XX XXXXXXX"
              value={jazzCashPhone}
              onChangeText={setJazzCashPhone}
              keyboardType="phone-pad"
            />
          </View>
          <Text style={styles.walletHint}>
            Used for receiving direct platform bonus payments and commission reconciliations.
          </Text>
        </View>
      </View>

      {/* Submit Action */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.submitBtn}
          activeOpacity={0.8}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <MaterialIcons name="verified" size={20} color={Colors.surface} />
          <Text style={styles.submitBtnText}>
            {isSubmitting ? 'Verifying...' : 'Save & Activate Ustad Badge'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backBtn} activeOpacity={0.7} onPress={onBack}>
          <Text style={styles.backBtnText}>Return to Worker Feed</Text>
        </TouchableOpacity>
      </View>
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
    paddingBottom: 48,
  },
  banner: {
    backgroundColor: Colors.primaryContainer,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  badgeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
    textAlign: 'center',
  },
  bannerDesc: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 16,
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
  },
  inputCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.onSurface,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Radius.md,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: Colors.onSurface,
    paddingVertical: 10,
  },
  uploadRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  uploadBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.surfaceContainerHighest,
    gap: 4,
  },
  uploadBoxDone: {
    backgroundColor: Colors.primaryContainer,
    borderStyle: 'solid',
    borderColor: Colors.primary,
  },
  uploadText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
  },
  uploadTextDone: {
    color: Colors.primary,
    fontWeight: '700',
  },
  walletHint: {
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    marginTop: 8,
    lineHeight: 15,
  },
  buttonContainer: {
    marginTop: Spacing.md,
    gap: 12,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: Radius.lg,
    gap: 8,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.surface,
  },
  backBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  backBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
  },
});
