export type AppRole = 'customer' | 'worker';

export type CustomerScreen = 'home' | 'booking' | 'radar' | 'assigned' | 'bookings' | 'account';
export type WorkerScreen = 'feed' | 'active_job' | 'kyc' | 'account';

export interface ServiceCategory {
  id: string;
  name: string;
  priceStarting: string;
  icon: string; // MaterialIcons name
  iconFamily?: 'MaterialIcons' | 'MaterialCommunityIcons';
  description: string;
}

export interface PeshawarLocality {
  id: string;
  name: string;
  sectorName?: string;
}

export interface Technician {
  id: string;
  name: string;
  rating: number;
  completedJobs: number;
  specialty: string;
  avatarUrl: string;
  phone: string;
  whatsapp: string;
  vehicle: string;
  isVerified: boolean;
}

export interface WorkerLead {
  id: string;
  serviceName: string;
  serviceCategory: string;
  icon: string;
  locality: string;
  distance: string;
  timeAgo: string;
  isUrgent: boolean;
  price: string;
  customerNote: string;
  hasVoiceNote: boolean;
  voiceNoteUrl?: string;
  voiceDuration: string;
  customerName: string;
  phone: string;
}

export interface ActiveJob {
  id: string;
  customerName: string;
  locality: string;
  fullAddress: string;
  serviceType: string;
  scheduledTime: string;
  inspectionFee: number;
  totalAmount: number;
  phone?: string;
  status: 'assigned' | 'arrived' | 'working' | 'completed';
}

export interface UserProfile {
  id: string;
  fullName: string;
  phone: string;
  role: AppRole;
  locality: string;
  rating?: number;
  completedJobs?: number;
  specialty?: string;
  vehicle?: string;
  isVerified: boolean;
  avatarUrl?: string;
}

export type AuthStage = 'portal_select' | 'phone_input' | 'otp_verify' | 'profile_setup' | 'authenticated';
