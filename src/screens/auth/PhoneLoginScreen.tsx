import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../theme/colors';
import { AppRole } from '../../types';
import { AuthService, DEV_TEST_ACCOUNTS } from '../../services/authService';

interface PhoneLoginScreenProps {
  role: AppRole;
  onOtpSent: (formattedPhone: string) => void;
  onBack: () => void;
}

export const PhoneLoginScreen: React.FC<PhoneLoginScreenProps> = ({
  role,
  onOtpSent,
  onBack,
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSendCode = async () => {
    const cleaned = phoneNumber.replace(/[^0-9]/g, '');
    if (cleaned.length < 9) {
      setErrorMsg('Please enter a valid 10-digit mobile number (e.g., 300 1234567)');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    const formatted = AuthService.formatPakistaniPhone(phoneNumber);
    const res = await AuthService.sendOtp(formatted);

    setLoading(false);
    if (res.success) {
      onOtpSent(formatted);
    } else {
      setErrorMsg(res.message || 'Failed to send SMS code. Please try again.');
    }
  };

  const handleFillTestNumber = () => {
    if (role === 'worker') {
      setPhoneNumber('3129876543');
    } else {
      setPhoneNumber('3001234567');
    }
    setErrorMsg(null);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Back Navigation */}
        <View style={styles.topNav}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={22} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={styles.topNavTitle}>
            {role === 'worker' ? 'Technician Login' : 'Customer Login'}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          {/* Header Info */}
          <View style={styles.headerWrap}>
            <View
              style={[
                styles.roleIconCircle,
                role === 'worker' && styles.roleIconCircleWorker,
              ]}
            >
              <MaterialIcons
                name={role === 'worker' ? 'engineering' : 'person'}
                size={28}
                color={role === 'worker' ? Colors.onPrimary : Colors.primary}
              />
            </View>
            <Text style={styles.title}>Enter Your Phone Number</Text>
            <Text style={styles.subtitle}>
              We will send a 6-digit verification code to your Pakistani mobile number via SMS.
            </Text>
          </View>

          {/* Pakistani Phone Number Input */}
          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>MOBILE NUMBER</Text>
            <View style={styles.phoneInputRow}>
              {/* Country Code Pill */}
              <View style={styles.countryCodePill}>
                <Text style={styles.flag}>🇵🇰</Text>
                <Text style={styles.countryCodeText}>+92</Text>
              </View>

              {/* Number Input */}
              <TextInput
                style={styles.phoneInput}
                placeholder="300 1234567"
                placeholderTextColor={Colors.outlineVariant}
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={(val) => {
                  setPhoneNumber(val);
                  if (errorMsg) setErrorMsg(null);
                }}
                maxLength={11}
                autoFocus
              />
            </View>

            {errorMsg && (
              <View style={styles.errorRow}>
                <MaterialIcons name="error-outline" size={16} color={Colors.error} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}
          </View>

          {/* Quick Fill Dev Number */}
          <TouchableOpacity
            style={styles.testNumberPill}
            onPress={handleFillTestNumber}
          >
            <MaterialIcons name="bolt" size={16} color={Colors.secondary} />
            <Text style={styles.testNumberText}>
              Tap to Autofill Test Number ({role === 'worker' ? '0312 9876543' : '0300 1234567'})
            </Text>
          </TouchableOpacity>

          {/* Send OTP Button */}
          <TouchableOpacity
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
            activeOpacity={0.85}
            onPress={handleSendCode}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.onPrimary} />
            ) : (
              <>
                <Text style={styles.submitBtnText}>Send Verification Code</Text>
                <MaterialIcons name="arrow-forward" size={18} color={Colors.onPrimary} />
              </>
            )}
          </TouchableOpacity>

          {/* Privacy Note */}
          <Text style={styles.privacyNote}>
            By signing in, you agree to Korkar Peshawar's Terms of Service and household privacy policy.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: 16,
    paddingBottom: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topNavTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: 20,
    gap: 18,
  },
  headerWrap: {
    alignItems: 'center',
    marginBottom: 8,
  },
  roleIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  roleIconCircleWorker: {
    backgroundColor: Colors.primary,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  inputCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 16,
    borderWidth: 1.5,
    borderColor: Colors.surfaceContainerHighest,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.outline,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  countryCodePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceContainerLow,
    paddingHorizontal: 12,
    height: 52,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
  },
  flag: {
    fontSize: 18,
  },
  countryCodeText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  phoneInput: {
    flex: 1,
    height: 52,
    backgroundColor: Colors.surfaceBright,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    paddingHorizontal: 14,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 1,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    fontWeight: '600',
  },
  testNumberPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceContainerLow,
    paddingVertical: 10,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.secondaryContainer,
  },
  testNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.secondary,
  },
  submitBtn: {
    height: 54,
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.onPrimary,
  },
  privacyNote: {
    fontSize: 11,
    color: Colors.outline,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 12,
  },
});
