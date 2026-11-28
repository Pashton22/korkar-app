import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../theme/colors';
import { AppRole } from '../../types';
import { DEV_TEST_ACCOUNTS } from '../../services/authService';

interface AuthPortalScreenProps {
  onSelectPortal: (role: AppRole) => void;
  onQuickDevLogin: (role: AppRole) => void;
}

export const AuthPortalScreen: React.FC<AuthPortalScreenProps> = ({
  onSelectPortal,
  onQuickDevLogin,
}) => {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Brand Hero */}
      <View style={styles.brandHero}>
        <View style={styles.brandBadge}>
          <MaterialIcons name="handyman" size={32} color={Colors.onPrimary} />
        </View>
        <Text style={styles.brandTitle}>KORKAR</Text>
        <Text style={styles.pashtoTitle}>کور کار — Peshawar Home Pro</Text>
        <Text style={styles.brandSubtitle}>
          Trusted local tradesmen and on-demand home maintenance in Khyber Pakhtunkhwa.
        </Text>
      </View>

      {/* Portal Selection Cards */}
      <View style={styles.portalCards}>
        {/* Customer Portal */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => onSelectPortal('customer')}
          style={styles.customerCard}
        >
          <View style={styles.cardHeader}>
            <View style={styles.iconCircleCustomer}>
              <MaterialIcons name="home" size={26} color={Colors.primary} />
            </View>
            <View style={styles.badgeCustomer}>
              <Text style={styles.badgeCustomerText}>HOMEOWNERS</Text>
            </View>
          </View>

          <Text style={styles.cardTitle}>Customer Portal</Text>
          <Text style={styles.cardDescription}>
            Book vetted electricians, plumbers, and technicians in Hayatabad, Cantt & University Town.
          </Text>

          <View style={styles.cardActionRow}>
            <Text style={styles.customerActionText}>Continue as Customer</Text>
            <MaterialIcons name="arrow-forward" size={18} color={Colors.primary} />
          </View>
        </TouchableOpacity>

        {/* Worker Portal */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => onSelectPortal('worker')}
          style={styles.workerCard}
        >
          <View style={styles.cardHeader}>
            <View style={styles.iconCircleWorker}>
              <MaterialIcons name="engineering" size={26} color={Colors.onSecondaryContainer} />
            </View>
            <View style={styles.badgeWorker}>
              <Text style={styles.badgeWorkerText}>USTADS & TECHNICIANS</Text>
            </View>
          </View>

          <Text style={styles.cardTitleWorker}>Technician Portal</Text>
          <Text style={styles.cardDescriptionWorker}>
            Accept verified high-paying repair leads near you. Instant cash settlement on completion.
          </Text>

          <View style={styles.cardActionRow}>
            <Text style={styles.workerActionText}>Enter Ustad Workspace</Text>
            <MaterialIcons name="arrow-forward" size={18} color={Colors.primaryFixed} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Dev Testing Quick Bypass Card */}
      <View style={styles.devCard}>
        <View style={styles.devCardHeader}>
          <MaterialIcons name="code" size={16} color={Colors.outline} />
          <Text style={styles.devCardTitle}>DEVELOPER QUICK TEST BYPASS</Text>
        </View>
        <Text style={styles.devCardDesc}>
          One-tap sign-in with pre-configured Pakistani test accounts (+92 OTP 123456):
        </Text>
        <View style={styles.devButtonsRow}>
          <TouchableOpacity
            style={styles.devBtn}
            onPress={() => onQuickDevLogin('customer')}
          >
            <MaterialIcons name="person" size={14} color={Colors.primary} />
            <Text style={styles.devBtnText}>Test Customer</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.devBtn}
            onPress={() => onQuickDevLogin('worker')}
          >
            <MaterialIcons name="construction" size={14} color={Colors.secondary} />
            <Text style={styles.devBtnText}>Test Ustad Tariq</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  brandHero: {
    alignItems: 'center',
    marginBottom: 6,
  },
  brandBadge: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.primary,
    letterSpacing: 2,
  },
  pashtoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.secondaryContainer,
    marginTop: 2,
  },
  brandSubtitle: {
    fontSize: 13,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
    lineHeight: 18,
  },
  portalCards: {
    gap: 16,
  },
  customerCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.xl,
    padding: 20,
    borderWidth: 1.5,
    borderColor: Colors.surfaceContainerHighest,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  workerCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    padding: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  iconCircleCustomer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleWorker: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCustomer: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceContainerLow,
  },
  badgeCustomerText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  badgeWorker: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  badgeWorkerText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.onPrimary,
    letterSpacing: 0.5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 4,
  },
  cardTitleWorker: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.onPrimary,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: Colors.onSurfaceVariant,
    lineHeight: 18,
    marginBottom: 16,
  },
  cardDescriptionWorker: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 18,
    marginBottom: 16,
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceContainerHighest,
  },
  customerActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  workerActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.onPrimary,
  },
  devCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    marginTop: 8,
  },
  devCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  devCardTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.outline,
    letterSpacing: 0.5,
  },
  devCardDesc: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    marginBottom: 10,
    lineHeight: 16,
  },
  devButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  devBtn: {
    flex: 1,
    height: 38,
    backgroundColor: Colors.surfaceBright,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
  },
  devBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
});
