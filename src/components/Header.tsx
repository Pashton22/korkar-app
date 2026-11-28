import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius } from '../theme/colors';
import { AppRole, UserProfile } from '../types';

interface HeaderProps {
  currentRole: AppRole;
  userProfile?: UserProfile | null;
  onRoleChange?: (role: AppRole) => void;
  onLogout?: () => void;
  selectedLocality?: string;
  onSelectLocality?: () => void;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  userProfile,
  onRoleChange,
  onLogout,
  selectedLocality = 'Hayatabad, Peshawar',
  onSelectLocality,
  title,
  showBack = false,
  onBack,
}) => {
  return (
    <View style={styles.container}>
      {/* Top row: Brand & Authenticated User Status */}
      <View style={styles.topRow}>
        <View style={styles.brandContainer}>
          <View style={styles.logoBadge}>
            <MaterialIcons name="handyman" size={18} color={Colors.onPrimary} />
          </View>
          <View>
            <Text style={styles.brandTitle}>Korkar</Text>
            <Text style={styles.brandSubtitle}>Peshawar Home Pro</Text>
          </View>
        </View>

        {/* User Status & Sign Out */}
        <View style={styles.userStatusContainer}>
          <View
            style={[
              styles.roleTag,
              currentRole === 'worker' ? styles.roleTagWorker : styles.roleTagCustomer,
            ]}
          >
            <MaterialIcons
              name={currentRole === 'worker' ? 'engineering' : 'person'}
              size={13}
              color={currentRole === 'worker' ? Colors.onPrimary : Colors.primary}
            />
            <Text
              style={[
                styles.roleTagText,
                currentRole === 'worker' ? styles.roleTagTextWorker : styles.roleTagTextCustomer,
              ]}
              numberOfLines={1}
            >
              {userProfile?.fullName
                ? userProfile.fullName.split(' ')[0]
                : currentRole === 'worker'
                ? 'Ustad'
                : 'Customer'}
            </Text>
          </View>

          {onLogout && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onLogout}
              style={styles.logoutBtn}
              accessibilityLabel="Sign Out"
            >
              <MaterialIcons name="logout" size={16} color={Colors.outline} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Sub Header: Location or Screen Title */}
      {showBack ? (
        <View style={styles.titleRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onBack}
            style={styles.backBtn}
          >
            <MaterialIcons name="arrow-back" size={22} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={styles.screenTitle}>{title || 'Back'}</Text>
          <View style={{ width: 36 }} />
        </View>
      ) : (
        <View style={styles.locationRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onSelectLocality}
            style={styles.locationSelector}
          >
            <MaterialIcons name="location-on" size={18} color={Colors.primary} />
            <View style={styles.locationTextWrap}>
              <Text style={styles.locationLabel}>Active Location</Text>
              <View style={styles.localityDropdownWrap}>
                <Text style={styles.localityText}>{selectedLocality}</Text>
                <MaterialIcons name="arrow-drop-down" size={18} color={Colors.primary} />
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.notificationBtn} activeOpacity={0.7}>
            <MaterialIcons name="notifications-none" size={22} color={Colors.primary} />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>
      )}

      {/* Jali Lattice Border Bottom Line */}
      <View style={styles.bottomBorder} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: Platform.OS === 'ios' ? 12 : 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceContainerHighest,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -0.3,
  },
  brandSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  userStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  roleTagCustomer: {
    backgroundColor: Colors.primaryContainer,
    borderColor: Colors.primary,
  },
  roleTagWorker: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  roleTagText: {
    fontSize: 12,
    fontWeight: '700',
    maxWidth: 90,
  },
  roleTagTextCustomer: {
    color: Colors.primary,
  },
  roleTagTextWorker: {
    color: Colors.onPrimary,
  },
  logoutBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  locationSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationTextWrap: {
    justifyContent: 'center',
  },
  locationLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  localityDropdownWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  localityText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  notificationBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHigh,
  },
  notificationBadge: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.secondaryContainer,
    borderWidth: 1.5,
    borderColor: Colors.surface,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    height: 38,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHigh,
  },
  screenTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
  },
  bottomBorder: {
    height: 1,
    backgroundColor: Colors.jaliTexture,
    marginTop: 8,
  },
});
