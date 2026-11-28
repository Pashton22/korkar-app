import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  StatusBar,
  Modal,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  BackHandler,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from './src/theme/colors';
import { Header } from './src/components/Header';
import { BottomNav } from './src/components/BottomNav';
import { HomeScreen } from './src/screens/customer/HomeScreen';
import { BookingScreen } from './src/screens/customer/BookingScreen';
import { RadarScreen } from './src/screens/customer/RadarScreen';
import { AssignedScreen } from './src/screens/customer/AssignedScreen';
import { BookingHistoryScreen } from './src/screens/customer/BookingHistoryScreen';
import { WorkerFeedScreen } from './src/screens/worker/WorkerFeedScreen';
import { ActiveJobScreen } from './src/screens/worker/ActiveJobScreen';
import { TechnicianKycScreen } from './src/screens/worker/TechnicianKycScreen';
import { AccountScreen } from './src/screens/common/AccountScreen';
import { AuthPortalScreen } from './src/screens/auth/AuthPortalScreen';
import { PhoneLoginScreen } from './src/screens/auth/PhoneLoginScreen';
import { OtpVerificationScreen } from './src/screens/auth/OtpVerificationScreen';
import { ProfileSetupScreen } from './src/screens/auth/ProfileSetupScreen';
import { AuthService, DEV_TEST_ACCOUNTS } from './src/services/authService';
import { I18nProvider, useTranslation } from './src/i18n/translations';
import {
  SERVICE_CATEGORIES,
  PESHAWAR_LOCALITIES,
  DEFAULT_TECHNICIAN,
  INITIAL_ACTIVE_JOB,
} from './src/data/mockData';
import {
  AppRole,
  AuthStage,
  UserProfile,
  CustomerScreen,
  WorkerScreen,
  ServiceCategory,
  WorkerLead,
  ActiveJob,
} from './src/types';

function MainApp() {
  const { t } = useTranslation();

  // Authentication & Session State
  const [authStage, setAuthStage] = useState<AuthStage>('portal_select');
  const [activeProfile, setActiveProfile] = useState<UserProfile | null>(null);
  const [selectedPortal, setSelectedPortal] = useState<AppRole>('customer');
  const [tempPhone, setTempPhone] = useState<string>('');
  const [isInitializing, setIsInitializing] = useState(true);

  // App Role & Navigation State
  const [customerScreen, setCustomerScreen] = useState<CustomerScreen>('home');
  const [workerScreen, setWorkerScreen] = useState<WorkerScreen>('feed');
  const [activeTab, setActiveTab] = useState<'home' | 'bookings' | 'account'>('home');

  // Selected Service and Locality
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>(SERVICE_CATEGORIES[0]);
  const [selectedLocality, setSelectedLocality] = useState<string>('Hayatabad, Peshawar');
  const [isLocalityModalVisible, setIsLocalityModalVisible] = useState(false);

  // Active Booking & Job State
  const [currentBooking, setCurrentBooking] = useState<{
    id?: string;
    service?: string;
    service_name?: string;
    locality?: string;
    street_address?: string;
    address?: string;
    description?: string;
    status?: string;
    technician_name?: string;
    technician_phone?: string;
  } | null>(null);

  const [activeWorkerJob, setActiveWorkerJob] = useState<ActiveJob>(INITIAL_ACTIVE_JOB);

  // Check persisted session on app launch
  useEffect(() => {
    AuthService.getActiveProfile().then((profile) => {
      if (profile) {
        setActiveProfile(profile);
        setSelectedPortal(profile.role);
        setAuthStage('authenticated');
      } else {
        setAuthStage('portal_select');
      }
      setIsInitializing(false);
    });
  }, []);

  // Android Hardware Back Button Handler
  useEffect(() => {
    const onBackPress = () => {
      if (authStage !== 'authenticated') {
        if (authStage === 'profile_setup' || authStage === 'otp_verify') {
          setAuthStage('phone_input');
          return true;
        }
        if (authStage === 'phone_input') {
          setAuthStage('portal_select');
          return true;
        }
        return false;
      }

      const role = activeProfile?.role || selectedPortal;
      if (role === 'customer') {
        if (
          customerScreen === 'booking' ||
          customerScreen === 'radar' ||
          customerScreen === 'assigned' ||
          customerScreen === 'bookings' ||
          customerScreen === 'account'
        ) {
          setCustomerScreen('home');
          setActiveTab('home');
          return true;
        }
      } else {
        if (
          workerScreen === 'kyc' ||
          workerScreen === 'account' ||
          workerScreen === 'active_job'
        ) {
          setWorkerScreen('feed');
          return true;
        }
      }
      return false; // Natural exit at home / feed
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [authStage, activeProfile, selectedPortal, customerScreen, workerScreen]);

  // Authentication Flow Handlers
  const handleSelectPortal = (role: AppRole) => {
    setSelectedPortal(role);
    setAuthStage('phone_input');
  };

  const handleOtpSent = (formattedPhone: string) => {
    setTempPhone(formattedPhone);
    setAuthStage('otp_verify');
  };

  const handleVerified = (profile: UserProfile) => {
    setActiveProfile(profile);
    setSelectedPortal(profile.role);
    if (profile.fullName === 'User' || profile.fullName === 'New Technician') {
      setAuthStage('profile_setup');
    } else {
      setAuthStage('authenticated');
    }
  };

  const handleProfileComplete = (updatedProfile: UserProfile) => {
    setActiveProfile(updatedProfile);
    setAuthStage('authenticated');
  };

  const handleQuickDevLogin = async (role: AppRole) => {
    const testAcc = DEV_TEST_ACCOUNTS[role];
    const res = await AuthService.verifyOtp(testAcc.phone, testAcc.code, role);
    if (res.profile) {
      setActiveProfile(res.profile);
      setSelectedPortal(role);
      setAuthStage('authenticated');
    }
  };

  const handleLogout = async () => {
    await AuthService.signOut();
    setActiveProfile(null);
    setCurrentBooking(null);
    setCustomerScreen('home');
    setWorkerScreen('feed');
    setActiveTab('home');
    setAuthStage('portal_select');
  };

  // Handlers for Customer Journey
  const handleSelectCategory = (category: ServiceCategory) => {
    setSelectedCategory(category);
    setCustomerScreen('booking');
  };

  const handleBookingSubmit = (bookingData: any) => {
    setCurrentBooking({
      ...bookingData,
      service: bookingData.service_name || bookingData.service || selectedCategory.name,
      locality: bookingData.locality || selectedLocality,
      address: bookingData.street_address || bookingData.address,
    });
    setCustomerScreen('radar');
  };

  const handleRadarMatch = (technicianInfo?: any) => {
    if (technicianInfo) {
      setCurrentBooking((prev) => ({
        ...prev,
        ...technicianInfo,
      }));
    }
    setCustomerScreen('assigned');
  };

  const handleAssignedDone = () => {
    setCustomerScreen('home');
    setActiveTab('home');
  };

  // Handlers for Worker Journey
  const handleAcceptWorkerLead = (lead: WorkerLead) => {
    setActiveWorkerJob({
      id: lead.id,
      customerName: lead.customerName,
      locality: lead.locality,
      fullAddress: `${lead.locality}, Peshawar`,
      serviceType: lead.serviceName,
      scheduledTime: 'Immediate Dispatch',
      inspectionFee: 500,
      totalAmount: parseInt(lead.price.replace(/[^0-9]/g, ''), 10) || 1500,
      phone: lead.phone,
      status: 'assigned',
    });
    setCurrentBooking((prev) => ({
      ...prev,
      status: 'accepted',
      technician_name: activeProfile?.fullName || 'Tariq Khan',
      technician_phone: activeProfile?.phone || '+92 312 9876543',
    }));
    setWorkerScreen('active_job');
  };

  const handleWorkerJobFinished = () => {
    setWorkerScreen('feed');
  };

  // Bottom Nav Tab Switch
  const handleTabChange = (tab: 'home' | 'bookings' | 'account') => {
    setActiveTab(tab);
    if (tab === 'home') {
      setCustomerScreen('home');
    } else if (tab === 'bookings') {
      setCustomerScreen('bookings');
    } else if (tab === 'account') {
      setCustomerScreen('account');
    }
  };

  // Initializing Splash
  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Korkar Peshawar...</Text>
      </View>
    );
  }

  // 1. Auth Flow: Portal Selection Screen
  if (authStage === 'portal_select') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ExpoStatusBar style="dark" />
        <AuthPortalScreen
          onSelectPortal={handleSelectPortal}
          onQuickDevLogin={handleQuickDevLogin}
        />
      </SafeAreaView>
    );
  }

  // 2. Auth Flow: Phone Input Screen
  if (authStage === 'phone_input') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ExpoStatusBar style="dark" />
        <PhoneLoginScreen
          role={selectedPortal}
          onOtpSent={handleOtpSent}
          onBack={() => setAuthStage('portal_select')}
        />
      </SafeAreaView>
    );
  }

  // 3. Auth Flow: OTP Verification Screen
  if (authStage === 'otp_verify') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ExpoStatusBar style="dark" />
        <OtpVerificationScreen
          phone={tempPhone}
          role={selectedPortal}
          onVerified={handleVerified}
          onBack={() => setAuthStage('phone_input')}
        />
      </SafeAreaView>
    );
  }

  // 4. Auth Flow: Profile Setup Screen
  if (authStage === 'profile_setup') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ExpoStatusBar style="dark" />
        <ProfileSetupScreen
          profile={
            activeProfile || {
              id: 'temp',
              fullName: 'User',
              phone: tempPhone,
              role: selectedPortal,
              locality: 'Hayatabad, Peshawar',
              isVerified: selectedPortal === 'customer',
            }
          }
          onComplete={handleProfileComplete}
        />
      </SafeAreaView>
    );
  }

  // 5. Authenticated App Flow
  const role = activeProfile?.role || selectedPortal;

  // Header Title & Back Config
  const getHeaderTitle = () => {
    if (role === 'customer') {
      if (customerScreen === 'booking') return `Book ${selectedCategory.name}`;
      if (customerScreen === 'assigned') return 'Technician Assigned';
      if (customerScreen === 'bookings') return t.bookingsTab;
      if (customerScreen === 'account') return t.userProfile;
      return t.appName;
    } else {
      if (workerScreen === 'active_job') return 'Current Active Task';
      if (workerScreen === 'kyc') return t.kycVerification;
      if (workerScreen === 'account') return t.userProfile;
      return 'Worker Duty & Leads';
    }
  };

  const isBackVisible =
    (role === 'customer' && customerScreen !== 'home') ||
    (role === 'worker' && workerScreen !== 'feed');

  const handleHeaderBack = () => {
    if (role === 'customer') {
      setCustomerScreen('home');
      setActiveTab('home');
    } else {
      setWorkerScreen('feed');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style={role === 'customer' && customerScreen === 'radar' ? 'light' : 'dark'} />
      <StatusBar
        backgroundColor={
          role === 'customer' && customerScreen === 'radar'
            ? Colors.primary
            : Colors.surface
        }
        barStyle={
          role === 'customer' && customerScreen === 'radar'
            ? 'light-content'
            : 'dark-content'
        }
      />

      {/* Top Header with Authenticated User & Logout */}
      {!(role === 'customer' && customerScreen === 'radar') && (
        <Header
          currentRole={role}
          userProfile={activeProfile}
          onLogout={handleLogout}
          selectedLocality={selectedLocality}
          onSelectLocality={() => setIsLocalityModalVisible(true)}
          showBack={isBackVisible}
          title={getHeaderTitle()}
          onBack={handleHeaderBack}
        />
      )}

      {/* Screen Routing Canvas */}
      <View style={styles.canvas}>
        {role === 'customer' ? (
          // Customer Screens
          <>
            {customerScreen === 'home' && (
              <HomeScreen
                onSelectCategory={handleSelectCategory}
                selectedLocality={selectedLocality}
                onOpenLocalityModal={() => setIsLocalityModalVisible(true)}
              />
            )}

            {customerScreen === 'booking' && (
              <BookingScreen
                category={selectedCategory}
                userProfile={activeProfile}
                onBack={() => {
                  setCustomerScreen('home');
                  setActiveTab('home');
                }}
                onSubmitBooking={handleBookingSubmit}
              />
            )}

            {customerScreen === 'radar' && (
              <RadarScreen
                bookingId={currentBooking?.id}
                locality={currentBooking?.locality || selectedLocality}
                serviceName={selectedCategory.name}
                onCancel={() => {
                  setCurrentBooking(null);
                  setCustomerScreen('home');
                  setActiveTab('home');
                }}
                onMatched={handleRadarMatch}
              />
            )}

            {customerScreen === 'assigned' && (
              <AssignedScreen
                bookingId={currentBooking?.id}
                technician={
                  currentBooking?.technician_name
                    ? {
                        id: currentBooking.id || 'tech',
                        name: currentBooking.technician_name,
                        phone: currentBooking.technician_phone || '+92 312 9876543',
                        whatsapp: currentBooking.technician_phone || '+923129876543',
                        rating: 4.9,
                        completedJobs: 42,
                        specialty: 'Master Technician',
                        avatarUrl:
                          'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=400&auto=format&fit=crop&q=80',
                        vehicle: 'Suzuki Mehran (Peshawar Reg)',
                        isVerified: true,
                      }
                    : DEFAULT_TECHNICIAN
                }
                serviceName={currentBooking?.service || selectedCategory.name}
                address={
                  currentBooking?.address
                    ? `${currentBooking.address}, ${currentBooking.locality}`
                    : 'Sector F-3, Phase 6, Hayatabad, Peshawar'
                }
                onDone={handleAssignedDone}
              />
            )}

            {customerScreen === 'bookings' && (
              <BookingHistoryScreen
                currentActiveBooking={currentBooking}
                onTrackActiveBooking={() => setCustomerScreen('assigned')}
                onRebookService={(serviceCat) => {
                  const cat = SERVICE_CATEGORIES.find((c) =>
                    c.name.toLowerCase().includes(serviceCat.toLowerCase())
                  );
                  if (cat) setSelectedCategory(cat);
                  setCustomerScreen('booking');
                }}
              />
            )}

            {customerScreen === 'account' && (
              <AccountScreen
                profile={activeProfile}
                onLogout={handleLogout}
                onOpenEditProfile={() => setAuthStage('profile_setup')}
              />
            )}
          </>
        ) : (
          // Worker Screens
          <>
            {workerScreen === 'feed' && (
              <WorkerFeedScreen
                onAcceptJob={handleAcceptWorkerLead}
                onOpenKyc={() => setWorkerScreen('kyc')}
                onOpenAccount={() => setWorkerScreen('account')}
              />
            )}

            {workerScreen === 'active_job' && (
              <ActiveJobScreen
                job={activeWorkerJob}
                onBack={() => setWorkerScreen('feed')}
                onJobFinished={handleWorkerJobFinished}
              />
            )}

            {workerScreen === 'kyc' && (
              <TechnicianKycScreen
                profile={activeProfile}
                onBack={() => setWorkerScreen('feed')}
                onKycSubmitted={(kycData) => {
                  if (activeProfile) {
                    setActiveProfile({
                      ...activeProfile,
                      isVerified: true,
                      vehicle: kycData.vehicleNumber || activeProfile.vehicle,
                    });
                  }
                  setWorkerScreen('feed');
                }}
              />
            )}

            {workerScreen === 'account' && (
              <AccountScreen
                profile={activeProfile}
                onLogout={handleLogout}
                onOpenKyc={() => setWorkerScreen('kyc')}
                onOpenEditProfile={() => setAuthStage('profile_setup')}
              />
            )}
          </>
        )}
      </View>

      {/* Bottom Nav Bar for Customer Mode */}
      {role === 'customer' &&
        customerScreen !== 'radar' &&
        customerScreen !== 'booking' && (
          <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
        )}

      {/* Locality Selector Modal */}
      <Modal
        visible={isLocalityModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsLocalityModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.selectLocality}</Text>
              <TouchableOpacity
                onPress={() => setIsLocalityModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <MaterialIcons name="close" size={20} color={Colors.onSurfaceVariant} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 320 }}>
              {PESHAWAR_LOCALITIES.map((loc) => (
                <TouchableOpacity
                  key={loc.id}
                  activeOpacity={0.7}
                  onPress={() => {
                    setSelectedLocality(`${loc.name}, Peshawar`);
                    setIsLocalityModalVisible(false);
                  }}
                  style={[
                    styles.localityModalItem,
                    selectedLocality.includes(loc.name) && styles.localityModalItemActive,
                  ]}
                >
                  <View>
                    <Text
                      style={[
                        styles.localityModalName,
                        selectedLocality.includes(loc.name) && styles.localityModalNameActive,
                      ]}
                    >
                      {loc.name}
                    </Text>
                    <Text style={styles.localityModalSector}>{loc.sectorName}</Text>
                  </View>
                  {selectedLocality.includes(loc.name) && (
                    <MaterialIcons name="check" size={20} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <MainApp />
    </I18nProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  canvas: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 32, 24, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 20,
    maxHeight: 420,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
  modalCloseBtn: {
    padding: 4,
  },
  localityModalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceContainerHighest,
  },
  localityModalItemActive: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Radius.md,
  },
  localityModalName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.onSurface,
  },
  localityModalNameActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  localityModalSector: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
  },
});
