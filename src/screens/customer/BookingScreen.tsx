import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../theme/colors';
import { PESHAWAR_LOCALITIES } from '../../data/mockData';
import { ServiceCategory, UserProfile } from '../../types';
import { VoiceRecorder } from '../../components/VoiceRecorder';
import { SupabaseService } from '../../services/supabaseService';
import { AudioService, RecordedAudioData } from '../../services/audioService';

interface BookingScreenProps {
  category: ServiceCategory;
  userProfile?: UserProfile | null;
  onBack: () => void;
  onSubmitBooking: (bookingData: any) => void;
}

export const BookingScreen: React.FC<BookingScreenProps> = ({
  category,
  userProfile,
  onBack,
  onSubmitBooking,
}) => {
  const [customerName, setCustomerName] = useState(
    userProfile?.fullName && userProfile.fullName !== 'User'
      ? userProfile.fullName
      : 'Ahmad Shah'
  );
  const [description, setDescription] = useState('');
  const [selectedLocality, setSelectedLocality] = useState(
    userProfile?.locality ? userProfile.locality.split(',')[0].trim() : PESHAWAR_LOCALITIES[0].name
  );
  const [streetAddress, setStreetAddress] = useState('House 42, Street 5, Sector E2');
  const [isLocalityDropdownOpen, setIsLocalityDropdownOpen] = useState(false);
  const [hasVoiceNote, setHasVoiceNote] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<RecordedAudioData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);

    let uploadedVoiceUrl: string | undefined = undefined;
    if (hasVoiceNote && recordedAudio?.uri) {
      const url = await AudioService.uploadVoiceNote(recordedAudio.uri, userProfile?.id);
      if (url) {
        uploadedVoiceUrl = url;
      }
    }

    const result = await SupabaseService.createBooking({
      customerId: userProfile?.id,
      customerName: customerName.trim() || userProfile?.fullName || 'Customer',
      customerPhone: userProfile?.phone || '+92 300 1234567',
      serviceId: category.id,
      serviceName: category.name,
      locality: selectedLocality,
      streetAddress: streetAddress,
      description: description || `Issue with ${category.name} in ${selectedLocality}`,
      hasVoiceNote,
      voiceNoteUrl: uploadedVoiceUrl,
      voiceDuration: recordedAudio?.durationFormatted || '0:15',
    });

    setIsSubmitting(false);
    onSubmitBooking(result);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Section 1: Issue Description */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <MaterialIcons name="edit-note" size={20} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Describe the Issue</Text>
          </View>

          {/* Text Area */}
          <TextInput
            style={styles.textArea}
            placeholder={`Describe the problem... (e.g., Sparks from the switchboard, AC not cooling, pipe leakage)`}
            placeholderTextColor={Colors.outlineVariant}
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />

          {/* OR Divider */}
          <View style={styles.orDividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Voice Recorder Component */}
          <VoiceRecorder
            onRecordingComplete={(recorded, data) => {
              setHasVoiceNote(recorded);
              setRecordedAudio(data || null);
            }}
          />
        </View>

        {/* Section 2: Customer & Service Location */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <MaterialIcons name="person-pin" size={20} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Your Contact & Location</Text>
          </View>

          {/* Customer Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Your Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Anas Khan"
              placeholderTextColor={Colors.outlineVariant}
              value={customerName}
              onChangeText={setCustomerName}
            />
          </View>

          {/* Locality Selector */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Locality / Area</Text>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsLocalityDropdownOpen(!isLocalityDropdownOpen)}
              style={styles.dropdownBtn}
            >
              <Text style={styles.dropdownValue}>{selectedLocality}</Text>
              <MaterialIcons
                name={isLocalityDropdownOpen ? 'expand-less' : 'expand-more'}
                size={22}
                color={Colors.outline}
              />
            </TouchableOpacity>

            {/* Dropdown Options */}
            {isLocalityDropdownOpen && (
              <View style={styles.dropdownMenu}>
                {PESHAWAR_LOCALITIES.map((loc) => (
                  <TouchableOpacity
                    key={loc.id}
                    activeOpacity={0.7}
                    onPress={() => {
                      setSelectedLocality(loc.name);
                      setIsLocalityDropdownOpen(false);
                    }}
                    style={[
                      styles.dropdownItem,
                      selectedLocality === loc.name && styles.dropdownItemActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        selectedLocality === loc.name && styles.dropdownItemTextActive,
                      ]}
                    >
                      {loc.name}
                    </Text>
                    {selectedLocality === loc.name && (
                      <MaterialIcons name="check" size={16} color={Colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Street / House Number */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Street / House / Sector Details</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., House 42, Street 5, Sector E2"
              placeholderTextColor={Colors.outlineVariant}
              value={streetAddress}
              onChangeText={setStreetAddress}
            />
          </View>
        </View>

        {/* Section 3: Transparent Pricing Card */}
        <View style={styles.pricingCard}>
          <MaterialIcons name="info-outline" size={22} color={Colors.secondaryContainer} />
          <View style={styles.pricingTextWrap}>
            <Text style={styles.pricingTitle}>Inspection Fee: PKR 500</Text>
            <Text style={styles.pricingBody}>
              Pay in cash directly to the technician upon completion. Final repair cost will be quoted clearly after diagnostics.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Fixed Bottom Action Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleSubmit}
          style={styles.submitBtn}
        >
          <MaterialIcons name="person-search" size={22} color={Colors.onPrimary} />
          <Text style={styles.submitBtnText}>Find Nearby Technician</Text>
        </TouchableOpacity>
      </View>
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
  sectionCard: {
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
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
  textArea: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.surfaceDim,
    borderRadius: Radius.md,
    padding: 12,
    fontSize: 14,
    color: Colors.onSurface,
    textAlignVertical: 'top',
    minHeight: 88,
  },
  orDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.surfaceVariant,
  },
  orText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.outline,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.surfaceDim,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    height: 48,
  },
  dropdownValue: {
    fontSize: 14,
    color: Colors.onSurface,
    fontWeight: '500',
  },
  dropdownMenu: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHigh,
    borderRadius: Radius.md,
    marginTop: 4,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceContainerLow,
  },
  dropdownItemActive: {
    backgroundColor: 'rgba(187, 237, 220, 0.2)',
  },
  dropdownItemText: {
    fontSize: 13,
    color: Colors.onSurface,
  },
  dropdownItemTextActive: {
    fontWeight: '700',
    color: Colors.primary,
  },
  textInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.surfaceDim,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    height: 48,
    fontSize: 14,
    color: Colors.onSurface,
  },
  pricingCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHigh,
    borderRadius: Radius.lg,
    padding: 14,
  },
  pricingTextWrap: {
    flex: 1,
  },
  pricingTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.onSurface,
  },
  pricingBody: {
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    lineHeight: 16,
    marginTop: 2,
  },
  bottomBar: {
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
  submitBtn: {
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
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.onPrimary,
  },
});
