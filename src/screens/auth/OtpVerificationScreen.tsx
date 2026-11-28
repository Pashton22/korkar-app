import React, { useState, useEffect } from 'react';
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
import { AppRole, UserProfile } from '../../types';
import { AuthService } from '../../services/authService';

interface OtpVerificationScreenProps {
  phone: string;
  role: AppRole;
  onVerified: (profile: UserProfile) => void;
  onBack: () => void;
}

export const OtpVerificationScreen: React.FC<OtpVerificationScreenProps> = ({
  phone,
  role,
  onVerified,
  onBack,
}) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [countdown]);

  const handleVerify = async (tokenToUse?: string) => {
    const finalCode = (tokenToUse || code).trim();
    if (finalCode.length < 6) {
      setErrorMsg('Please enter the full 6-digit verification code');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    const res = await AuthService.verifyOtp(phone, finalCode, role);
    setLoading(false);

    if (res.success && res.profile) {
      onVerified(res.profile);
    } else {
      setErrorMsg(res.error || 'Invalid or expired code. Please try again.');
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setErrorMsg(null);
    setCountdown(30);
    await AuthService.sendOtp(phone);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Navigation */}
        <View style={styles.topNav}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={22} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={styles.topNavTitle}>Verification</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          {/* Header */}
          <View style={styles.headerWrap}>
            <View style={styles.shieldCircle}>
              <MaterialIcons name="verified-user" size={30} color={Colors.primary} />
            </View>
            <Text style={styles.title}>Enter 6-Digit Code</Text>
            <Text style={styles.subtitle}>
              Code sent to <Text style={styles.phoneBold}>{phone}</Text>
            </Text>
          </View>

          {/* OTP Code Input */}
          <View style={styles.otpCard}>
            <Text style={styles.inputLabel}>VERIFICATION CODE (SMS)</Text>

            <TextInput
              style={styles.otpInput}
              placeholder="123456"
              placeholderTextColor={Colors.outlineVariant}
              keyboardType="number-pad"
              maxLength={6}
              value={code}
              onChangeText={(val) => {
                setCode(val);
                if (errorMsg) setErrorMsg(null);
                if (val.length === 6) {
                  handleVerify(val);
                }
              }}
              autoFocus
            />

            {errorMsg && (
              <View style={styles.errorRow}>
                <MaterialIcons name="error-outline" size={16} color={Colors.error} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}
          </View>

          {/* One-Tap Dev Verify Helper */}
          <TouchableOpacity
            style={styles.devPill}
            onPress={() => {
              setCode('123456');
              handleVerify('123456');
            }}
          >
            <MaterialIcons name="bolt" size={16} color={Colors.secondary} />
            <Text style={styles.devPillText}>Dev Test: One-Tap Fill & Verify (123456)</Text>
          </TouchableOpacity>

          {/* Verify CTA */}
          <TouchableOpacity
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
            activeOpacity={0.85}
            onPress={() => handleVerify()}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.onPrimary} />
            ) : (
              <>
                <Text style={styles.submitBtnText}>Verify & Enter Korkar</Text>
                <MaterialIcons name="check" size={18} color={Colors.onPrimary} />
              </>
            )}
          </TouchableOpacity>

          {/* Resend Row */}
          <View style={styles.resendRow}>
            <Text style={styles.resendText}>Didn't receive the SMS code? </Text>
            <TouchableOpacity onPress={handleResend} disabled={countdown > 0}>
              <Text
                style={[
                  styles.resendBtnText,
                  countdown > 0 && styles.resendBtnTextDisabled,
                ]}
              >
                {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
              </Text>
            </TouchableOpacity>
          </View>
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
    paddingTop: 24,
    gap: 20,
  },
  headerWrap: {
    alignItems: 'center',
    marginBottom: 8,
  },
  shieldCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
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
  },
  phoneBold: {
    fontWeight: '700',
    color: Colors.primary,
  },
  otpCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 18,
    borderWidth: 1.5,
    borderColor: Colors.surfaceContainerHighest,
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.outline,
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  otpInput: {
    width: '100%',
    height: 60,
    backgroundColor: Colors.surfaceBright,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: Colors.primary,
    textAlign: 'center',
    fontSize: 28,
    fontWeight: '900',
    color: Colors.primary,
    letterSpacing: 12,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    fontWeight: '600',
  },
  devPill: {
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
  devPillText: {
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
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  resendText: {
    fontSize: 13,
    color: Colors.onSurfaceVariant,
  },
  resendBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  resendBtnTextDisabled: {
    color: Colors.outline,
  },
});
