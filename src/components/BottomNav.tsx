import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Typography } from '../theme/colors';
import { useTranslation } from '../i18n/translations';

interface BottomNavProps {
  activeTab: 'home' | 'bookings' | 'account';
  onTabChange: (tab: 'home' | 'bookings' | 'account') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Home Tab */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onTabChange('home')}
        style={[
          styles.tabItem,
          activeTab === 'home' && styles.tabItemActive,
        ]}
      >
        <MaterialIcons
          name="home"
          size={20}
          color={activeTab === 'home' ? Colors.onPrimary : Colors.onSurfaceVariant}
        />
        <Text
          style={[
            styles.tabLabel,
            activeTab === 'home' && styles.tabLabelActive,
          ]}
        >
          {t.homeTab}
        </Text>
      </TouchableOpacity>

      {/* Bookings / Radar Tab */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onTabChange('bookings')}
        style={[
          styles.tabItem,
          activeTab === 'bookings' && styles.tabItemActive,
        ]}
      >
        <MaterialIcons
          name="explore"
          size={20}
          color={activeTab === 'bookings' ? Colors.onPrimary : Colors.onSurfaceVariant}
        />
        <Text
          style={[
            styles.tabLabel,
            activeTab === 'bookings' && styles.tabLabelActive,
          ]}
        >
          {t.bookingsTab}
        </Text>
      </TouchableOpacity>

      {/* Account Tab */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onTabChange('account')}
        style={[
          styles.tabItem,
          activeTab === 'account' && styles.tabItemActive,
        ]}
      >
        <MaterialIcons
          name="person"
          size={20}
          color={activeTab === 'account' ? Colors.onPrimary : Colors.onSurfaceVariant}
        />
        <Text
          style={[
            styles.tabLabel,
            activeTab === 'account' && styles.tabLabelActive,
          ]}
        >
          {t.accountTab}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Colors.surfaceContainerLowest,
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceContainerHighest,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 8,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: Radius.full,
  },
  tabItemActive: {
    backgroundColor: Colors.primaryContainer,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
  },
  tabLabelActive: {
    color: Colors.onPrimary,
    fontWeight: '700',
  },
});
