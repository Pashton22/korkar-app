import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../theme/colors';
import { UserProfile } from '../../types';
import { PESHAWAR_LOCALITIES } from '../../data/mockData';
import { AuthService } from '../../services/authService';

interface ProfileSetupScreenProps {
  profile: UserProfile;
  onComplete: (updated: UserProfile) => void;
}

export const ProfileSetupScreen: React.FC<ProfileSetupScreenProps> = ({
  profile,
  onComplete,
}) => {
  const [fullName, setFullName] = useState(
    profile.fullName !== 'User' && profile.fullName !== 'Korkar User'
      ? profile.fullName
      : profile.role === 'worker'
      ? 'Tariq Khan'
      : 'Ahmad Shah'
  );
  const [locality, setLocality] = useState(
    profile.locality || PESHAWAR_LOCALITIES[0].name
  );
  const [specialty, setSpecialty] = useState(
    profile.specialty || (profile.role === 'worker' ? 'Master Electrician' : '')
  );
  const [vehicle, setVehicle] = useState(
    profile.vehicle || (profile.role === 'worker' ? 'Motorcycle (Peshawar Reg)' : '')
  );
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    const updated = await AuthService.updateProfile({
      fullName: fullName.trim(),
      locality,
      specialty: profile.role === 'worker' ? specialty : undefined,
      vehicle: profile.role === 'worker' ? vehicle : undefined,
    });
    setLoading(false);

    onComplete(updated || { ...profile, fullName, locality, specialty, vehicle });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.avatarCircle}>
          <MaterialIcons
            name={profile.role === 'worker' ? 'engineering' : 'person'}
            size={36}
            color={Colors.primary}
          />
        </View>
        <Text style={styles.title}>Complete Your Profile</Text>
        <Text style={styles.subtitle}>
          {profile.role === 'worker'
            ? 'Set your trade details and operational sector in Peshawar.'
            : 'Help technicians locate and connect with you quickly.'}
        </Text>
      </View>

      <View style={styles.formCard}>
        {/* Full Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>FULL NAME</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="e.g. Tariq Khan"
            placeholderTextColor={Colors.outlineVariant}
          />
        </View>

        {/* Locality Selector */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>PRIMARY PESHAWAR SECTOR</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.localityChips}
          >
            {PESHAWAR_LOCALITIES.slice(0, 6).map((loc) => {
              const active = locality.includes(loc.name);
              return (
                <TouchableOpacity
                  key={loc.id}
                  style={[styles.localityChip, active && styles.localityChipActive]}
                  onPress={() => setLocality(`${loc.name}, Peshawar`)}
                >
                  <Text
                    style={[
                      styles.localityChipText,
                      active && styles.localityChipTextActive,
                    ]}
                  >
                    {loc.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Worker-Specific Fields */}
        {profile.role === 'worker' && (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>PRIMARY TRADE & SPECIALTY</Text>
              <TextInput
                style={styles.input}
                value={specialty}
                onChangeText={setSpecialty}
                placeholder="e.g. Master Electrician / Plumber"
                placeholderTextColor={Colors.outlineVariant}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>SERVICE VEHICLE (FOR RAPID DISPATCH)</Text>
              <TextInput
                style={styles.input}
                value={vehicle}
                onChangeText={setVehicle}
                placeholder="e.g. Honda CD70 (Peshawar Reg)"
                placeholderTextColor={Colors.outlineVariant}
              />
            </View>
          </>
        )}
      </View>

      <TouchableOpacity
        style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
        activeOpacity={0.85}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={Colors.onPrimary} />
        ) : (
          <>
            <Text style={styles.submitBtnText}>Save & Enter Dashboard</Text>
            <MaterialIcons name="arrow-forward" size={18} color={Colors.onPrimary} />
          </>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  content: {
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: 36,
    paddingBottom: 48,
    gap: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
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
    paddingHorizontal: 16,
    lineHeight: 18,
  },
  formCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 18,
    borderWidth: 1.5,
    borderColor: Colors.surfaceContainerHighest,
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.outline,
    letterSpacing: 0.5,
  },
  input: {
    height: 50,
    backgroundColor: Colors.surfaceBright,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    paddingHorizontal: 14,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
  },
  localityChips: {
    gap: 8,
    paddingVertical: 4,
  },
  localityChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
  },
  localityChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  localityChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
  },
  localityChipTextActive: {
    color: Colors.onPrimary,
    fontWeight: '700',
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
});
