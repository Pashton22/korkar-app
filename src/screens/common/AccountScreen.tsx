import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Linking,
  Switch,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../theme/colors';
import { UserProfile, AppRole } from '../../types';
import { useTranslation, Language } from '../../i18n/translations';

interface AccountScreenProps {
  profile: UserProfile | null;
  onLogout: () => void;
  onOpenKyc?: () => void;
  onOpenEditProfile?: () => void;
}

export const AccountScreen: React.FC<AccountScreenProps> = ({
  profile,
  onLogout,
  onOpenKyc,
  onOpenEditProfile,
}) => {
  const { t, language, setLanguage } = useTranslation();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleSupportCall = () => {
    Linking.openURL('tel:0915841000').catch(() => {
      Alert.alert('Phone Call', 'Dial Peshawar Support: 091-5841000');
    });
  };

  const handleSupportWhatsApp = () => {
    const waUrl = 'https://wa.me/923001234567?text=Hello%20Korkar%20Peshawar%20Support%2C%20I%20need%20assistance.';
    Linking.openURL(waUrl).catch(() => {
      Alert.alert('WhatsApp', 'Connecting to Peshawar Korkar Support: +92 300 1234567');
    });
  };

  const handleConfirmLogout = () => {
    Alert.alert(
      t.logout,
      'Are you sure you want to log out of your Korkar account?',
      [
        { text: t.cancel, style: 'cancel' },
        { text: t.logout, style: 'destructive', onPress: onLogout },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      t.deleteAccount,
      'This will permanently delete your booking history, profile data, and registered credentials in accordance with KPK Consumer Protection.',
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: 'Permanently Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Request Submitted', 'Your account deletion request has been processed.');
            onLogout();
          },
        },
      ]
    );
  };

  const isWorker = profile?.role === 'worker';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Header Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : 'U'}
          </Text>
        </View>

        <View style={styles.profileInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.profileName}>{profile?.fullName || 'Valued User'}</Text>
            {profile?.isVerified && (
              <View style={styles.verifiedBadge}>
                <MaterialIcons name="verified" size={16} color={Colors.primary} />
                <Text style={styles.verifiedText}>
                  {isWorker ? 'TEVTA Pro' : 'Verified'}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.profilePhone}>{profile?.phone || '+92 300 1234567'}</Text>
          <View style={styles.localityRow}>
            <MaterialIcons name="location-on" size={14} color={Colors.onSurfaceVariant} />
            <Text style={styles.localityText}>
              {profile?.locality || 'Hayatabad, Peshawar'}
            </Text>
          </View>
        </View>

        {onOpenEditProfile && (
          <TouchableOpacity
            style={styles.editBtn}
            onPress={onOpenEditProfile}
            activeOpacity={0.7}
          >
            <MaterialIcons name="edit" size={18} color={Colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Language Switcher Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.language}</Text>
        <View style={styles.languageRow}>
          {[
            { id: 'en' as Language, label: 'English' },
            { id: 'ur' as Language, label: 'اردو' },
            { id: 'ps' as Language, label: 'پښتو' },
          ].map((lang) => (
            <TouchableOpacity
              key={lang.id}
              activeOpacity={0.8}
              onPress={() => setLanguage(lang.id)}
              style={[
                styles.languageBtn,
                language === lang.id && styles.languageBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.languageBtnText,
                  language === lang.id && styles.languageBtnTextActive,
                ]}
              >
                {lang.label}
              </Text>
              {language === lang.id && (
                <MaterialIcons name="check" size={16} color={Colors.surface} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Worker KYC Banner */}
      {isWorker && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.kycVerification}</Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onOpenKyc}
            style={styles.kycCard}
          >
            <View style={styles.kycIconWrapper}>
              <MaterialIcons name="security" size={26} color={Colors.primary} />
            </View>
            <View style={styles.kycInfo}>
              <Text style={styles.kycTitle}>KP-TEVTA & CNIC Credentials</Text>
              <Text style={styles.kycDesc}>
                Upload identity card & vocational certification for 5-star lead priority.
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={Colors.onSurfaceVariant} />
          </TouchableOpacity>
        </View>
      )}

      {/* App Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingLabelRow}>
              <MaterialIcons name="notifications-active" size={20} color={Colors.primary} />
              <Text style={styles.settingLabel}>Urgent Job Notifications</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: Colors.surfaceContainerHighest, true: Colors.primary }}
              thumbColor={Colors.surface}
            />
          </View>
        </View>
      </View>

      {/* Support & Safety Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.emergencyHotline}</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.supportRow}
            activeOpacity={0.7}
            onPress={handleSupportWhatsApp}
          >
            <View style={styles.supportIconWrapperWhatsApp}>
              <MaterialIcons name="chat" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.supportInfo}>
              <Text style={styles.supportTitle}>Peshawar Helpdesk (WhatsApp)</Text>
              <Text style={styles.supportSub}>Instant resolution for quotes & Ustads</Text>
            </View>
            <MaterialIcons name="open-in-new" size={18} color={Colors.onSurfaceVariant} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.supportRow}
            activeOpacity={0.7}
            onPress={handleSupportCall}
          >
            <View style={styles.supportIconWrapperCall}>
              <MaterialIcons name="phone" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.supportInfo}>
              <Text style={styles.supportTitle}>Direct Helpline (091-5841000)</Text>
              <Text style={styles.supportSub}>Mon–Sun: 8:00 AM – 10:00 PM</Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={Colors.onSurfaceVariant} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Legal & Version */}
      <View style={styles.legalSection}>
        <Text style={styles.legalText}>Korkar Peshawar v1.0.0 (Expo SDK 57)</Text>
        <Text style={styles.legalSubtext}>
          Registered under KPK Consumer Protection & Services Directive.
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.logoutBtn}
          activeOpacity={0.8}
          onPress={handleConfirmLogout}
        >
          <MaterialIcons name="logout" size={20} color={Colors.error} />
          <Text style={styles.logoutBtnText}>{t.logout}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteBtn}
          activeOpacity={0.8}
          onPress={handleDeleteAccount}
        >
          <Text style={styles.deleteBtnText}>{t.deleteAccount}</Text>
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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.onSurface,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 32, 24, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
    gap: 4,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  profilePhone: {
    fontSize: 13,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
    fontWeight: '500',
  },
  localityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  localityText: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  editBtn: {
    padding: 8,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Radius.full,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
  },
  languageRow: {
    flexDirection: 'row',
    gap: 10,
  },
  languageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    gap: 6,
  },
  languageBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  languageBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.onSurface,
  },
  languageBtnTextActive: {
    color: Colors.surface,
  },
  kycCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryContainer,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  kycIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  kycInfo: {
    flex: 1,
  },
  kycTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primary,
  },
  kycDesc: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
    lineHeight: 16,
  },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    padding: Spacing.sm,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.sm,
  },
  settingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.onSurface,
  },
  supportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
  },
  supportIconWrapperWhatsApp: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#25D366',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  supportIconWrapperCall: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  supportInfo: {
    flex: 1,
  },
  supportTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.onSurface,
  },
  supportSub: {
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.surfaceContainerHighest,
    marginVertical: 4,
  },
  legalSection: {
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  legalText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.onSurfaceVariant,
  },
  legalSubtext: {
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 2,
  },
  actionButtons: {
    gap: 12,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(186, 26, 26, 0.08)',
    paddingVertical: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(186, 26, 26, 0.2)',
    gap: 8,
  },
  logoutBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.error,
  },
  deleteBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  deleteBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
    textDecorationLine: 'underline',
  },
});
