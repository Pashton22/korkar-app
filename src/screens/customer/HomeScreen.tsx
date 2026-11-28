import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../theme/colors';
import { SERVICE_CATEGORIES } from '../../data/mockData';
import { ServiceCategory } from '../../types';
import { SupabaseService } from '../../services/supabaseService';

interface HomeScreenProps {
  onSelectCategory: (category: ServiceCategory) => void;
  selectedLocality: string;
  onOpenLocalityModal: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onSelectCategory,
  selectedLocality,
  onOpenLocalityModal,
}) => {
  const [categories, setCategories] = React.useState<ServiceCategory[]>(SERVICE_CATEGORIES);

  React.useEffect(() => {
    SupabaseService.getServices().then((data) => {
      if (data && data.length > 0) {
        setCategories(data);
      }
    });
  }, []);
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Trust & Hero Banner */}
      <View style={styles.heroBanner}>
        {/* Subtle decorative background shape */}
        <View style={styles.heroShape} />

        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>ZERO BOOKING FEE</Text>
        </View>

        <Text style={styles.heroTitle}>Trusted Home Services in Peshawar</Text>

        <View style={styles.heroPerks}>
          <View style={styles.perkItem}>
            <MaterialIcons name="verified" size={16} color={Colors.primaryFixed} />
            <Text style={styles.perkText}>Verified Technicians</Text>
          </View>
          <Text style={styles.perkDot}>•</Text>
          <View style={styles.perkItem}>
            <MaterialIcons name="payments" size={16} color={Colors.primaryFixed} />
            <Text style={styles.perkText}>Cash on Completion</Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => onSelectCategory(SERVICE_CATEGORIES[0])}
          style={styles.heroCta}
        >
          <Text style={styles.heroCtaText}>Book Electrician Now</Text>
          <MaterialIcons name="arrow-forward" size={16} color={Colors.onSecondaryContainer} />
        </TouchableOpacity>
      </View>

      {/* Categories Header */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Our Services</Text>
          <Text style={styles.sectionSubtitle}>Select a service for instant Peshawar matching</Text>
        </View>
      </View>

      {/* Categories Grid (2 columns) */}
      <View style={styles.gridContainer}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            activeOpacity={0.8}
            onPress={() => onSelectCategory(category)}
            style={styles.categoryCard}
          >
            <View style={styles.categoryIconCircle}>
              <MaterialIcons
                name={category.icon as any}
                size={28}
                color={Colors.primary}
              />
            </View>

            <Text style={styles.categoryName}>{category.name}</Text>
            
            <View style={styles.pricePill}>
              <Text style={styles.pricePillText}>{category.priceStarting}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Peshawar Guarantee Card */}
      <View style={styles.guaranteeCard}>
        <View style={styles.guaranteeIconWrap}>
          <MaterialIcons name="security" size={24} color={Colors.success} />
        </View>
        <View style={styles.guaranteeTextWrap}>
          <Text style={styles.guaranteeTitle}>The Peshawar Pro Guarantee</Text>
          <Text style={styles.guaranteeBody}>
            Every technician is background checked with local Peshawar verification. Transparent inspection rates with no hidden fees.
          </Text>
        </View>
      </View>

      {/* Quick Emergency Call Strip */}
      <View style={styles.emergencyCard}>
        <View style={styles.emergencyLeft}>
          <MaterialIcons name="electric-bolt" size={20} color={Colors.error} />
          <View>
            <Text style={styles.emergencyTitle}>Emergency Short-Circuit or Leak?</Text>
            <Text style={styles.emergencySubtitle}>Priority dispatch within 15 minutes</Text>
          </View>
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onSelectCategory(SERVICE_CATEGORIES[0])}
          style={styles.emergencyBtn}
        >
          <Text style={styles.emergencyBtnText}>Instant Match</Text>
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
  scrollContent: {
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: 14,
    paddingBottom: 24,
    gap: 16,
  },
  heroBanner: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: 18,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  heroShape: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(187, 237, 220, 0.08)',
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.inversePrimary,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Radius.full,
    marginBottom: 8,
  },
  heroBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.6,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.onPrimary,
    lineHeight: 28,
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  heroPerks: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  perkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  perkText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '500',
  },
  perkDot: {
    color: Colors.primaryFixed,
    fontSize: 12,
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.secondaryContainer,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: Radius.md,
    alignSelf: 'flex-start',
  },
  heroCtaText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.onSecondaryContainer,
  },
  sectionHeader: {
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  categoryCard: {
    width: (Dimensions.get('window').width - Spacing.marginMobile * 2 - 12) / 2,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: 8,
  },
  categoryIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(187, 237, 220, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.onSurface,
    textAlign: 'center',
  },
  pricePill: {
    backgroundColor: Colors.tertiaryFixed,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Radius.sm,
  },
  pricePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.secondary,
  },
  guaranteeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHigh,
    borderRadius: Radius.lg,
    padding: 14,
    marginTop: 4,
  },
  guaranteeIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guaranteeTextWrap: {
    flex: 1,
  },
  guaranteeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  guaranteeBody: {
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    lineHeight: 16,
    marginTop: 2,
  },
  emergencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.errorContainer,
    borderRadius: Radius.lg,
    padding: 12,
    gap: 8,
  },
  emergencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  emergencyTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.onErrorContainer,
  },
  emergencySubtitle: {
    fontSize: 10,
    color: Colors.onErrorContainer,
  },
  emergencyBtn: {
    backgroundColor: Colors.error,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: Radius.full,
  },
  emergencyBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.onError,
  },
});
