import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'en' | 'ur' | 'ps';

export interface Translations {
  appName: string;
  tagline: string;
  // Tabs
  homeTab: string;
  bookingsTab: string;
  accountTab: string;
  // Service Categories
  electrician: string;
  plumber: string;
  acTech: string;
  carpenter: string;
  solarTech: string;
  painter: string;
  // Common UI
  back: string;
  cancel: string;
  save: string;
  call: string;
  whatsapp: string;
  directions: string;
  status: string;
  fee: string;
  inspectionFee: string;
  logout: string;
  deleteAccount: string;
  supportHelp: string;
  verifiedBadge: string;
  kycVerification: string;
  // Booking Screen
  describeProblem: string;
  voiceNotePrompt: string;
  recordVoiceNote: string;
  stopRecording: string;
  playVoiceNote: string;
  confirmBooking: string;
  selectLocality: string;
  // Statuses
  searchingUstads: string;
  ustadAssigned: string;
  ustadArrived: string;
  inProgress: string;
  jobCompleted: string;
  // Worker side
  availableLeads: string;
  acceptLead: string;
  activeJob: string;
  cashSettled: string;
  submitSettlement: string;
  collectCash: string;
  // Account
  userProfile: string;
  phone: string;
  locality: string;
  language: string;
  emergencyHotline: string;
}

const en: Translations = {
  appName: 'Korkar',
  tagline: 'Peshawar On-Demand Home Pros',
  homeTab: 'Home',
  bookingsTab: 'Bookings',
  accountTab: 'Account',
  electrician: 'Electrician',
  plumber: 'Plumber',
  acTech: 'AC Repair',
  carpenter: 'Carpenter',
  solarTech: 'Solar Tech',
  painter: 'Painter',
  back: 'Back',
  cancel: 'Cancel',
  save: 'Save Changes',
  call: 'Call',
  whatsapp: 'WhatsApp',
  directions: 'Directions',
  status: 'Status',
  fee: 'Fee',
  inspectionFee: 'Inspection Fee: PKR 500',
  logout: 'Log Out',
  deleteAccount: 'Delete Account',
  supportHelp: 'Peshawar Support Hotline',
  verifiedBadge: 'KP-TEVTA Verified',
  kycVerification: 'Technician KYC & Verification',
  describeProblem: 'Describe the issue or record a voice note',
  voiceNotePrompt: 'Record a voice note in Pashto or Urdu for your Ustad',
  recordVoiceNote: 'Hold to Record Voice Note',
  stopRecording: 'Stop Recording',
  playVoiceNote: 'Play Voice Note',
  confirmBooking: 'Request Immediate Dispatch',
  selectLocality: 'Select Peshawar Locality',
  searchingUstads: 'Broadcasting to nearby Ustads...',
  ustadAssigned: 'Ustad Assigned',
  ustadArrived: 'Arrived at Location',
  inProgress: 'Repair Work in Progress',
  jobCompleted: 'Service Completed',
  availableLeads: 'Available Leads Nearby',
  acceptLead: 'Accept Job Now',
  activeJob: 'Current Active Job',
  cashSettled: 'Cash Payment Settled',
  submitSettlement: 'Complete & Collect Cash',
  collectCash: 'Collect Cash Payment',
  userProfile: 'My Profile',
  phone: 'Phone Number',
  locality: 'Peshawar Sector',
  language: 'App Language',
  emergencyHotline: 'Help & Safety Hotline',
};

const ur: Translations = {
  appName: 'کور کار',
  tagline: 'پشاور ہوم سروسز نیٹ ورک',
  homeTab: 'ہوم',
  bookingsTab: 'بکنگز',
  accountTab: 'اکاؤنٹ',
  electrician: 'الیکٹریشن',
  plumber: 'پلمبر',
  acTech: 'اے سی ٹیکنیشن',
  carpenter: 'بڑھئی / ترکھان',
  solarTech: 'سولر ایکسپرٹ',
  painter: 'پینٹر',
  back: 'پیچھے',
  cancel: 'منسوخ کریں',
  save: 'تبدیلی محفوظ کریں',
  call: 'کال کریں',
  whatsapp: 'واٹس ایپ',
  directions: 'راستہ دیکھیں',
  status: 'حیثیت',
  fee: 'فیس',
  inspectionFee: 'معائنہ فیس: 500 روپے',
  logout: 'لاگ آؤٹ',
  deleteAccount: 'اکاؤنٹ ختم کریں',
  supportHelp: 'پشاور کسٹمر سپورٹ',
  verifiedBadge: 'تصدیق شدہ استاد',
  kycVerification: 'استاد رجسٹریشن و تصدیق',
  describeProblem: 'مسئلہ بیان کریں یا صوتی پیغام ریکارڈ کریں',
  voiceNotePrompt: 'استاد کے لیے پشتو یا اردو میں آواز ریکارڈ کریں',
  recordVoiceNote: 'آواز ریکارڈ کرنے کے لیے دبائیں',
  stopRecording: 'ریکارڈنگ بند کریں',
  playVoiceNote: 'آواز سنیں',
  confirmBooking: 'فوری بکنگ کی درخواست بھیجیں',
  selectLocality: 'پشاور کا علاقہ منتخب کریں',
  searchingUstads: 'قریبی استاد کی تلاش جاری ہے...',
  ustadAssigned: 'استاد تفویض ہو گیا',
  ustadArrived: 'استاد گھر پہنچ گیا',
  inProgress: 'مرمت کا کام جاری ہے',
  jobCompleted: 'کام مکمل ہو گیا',
  availableLeads: 'قریبی دستیاب کام',
  acceptLead: 'ابھی کام قبول کریں',
  activeJob: 'موجودہ فعال کام',
  cashSettled: 'نقد رقم وصول ہو گئی',
  submitSettlement: 'مکمل کریں اور کیش وصول کریں',
  collectCash: 'نقد ادائیگی وصول کریں',
  userProfile: 'میری پروفائل',
  phone: 'فون نمبر',
  locality: 'پشاور سیکٹر',
  language: 'ایپ کی زبان',
  emergencyHotline: 'امدادی ہیلپ لائن',
};

const ps: Translations = {
  appName: 'کور کار',
  tagline: 'د پیښور کورنیو خدماتو شبکه',
  homeTab: 'کور',
  bookingsTab: 'کارونه',
  accountTab: 'پروفایل',
  electrician: 'د برښنا کار',
  plumber: 'د نل کار',
  acTech: 'د ای سی کار',
  carpenter: 'ترکاڼ',
  solarTech: 'د سولر کار',
  painter: 'د رنګ کار',
  back: 'شاته',
  cancel: 'لغوه کول',
  save: 'بدلونونه خوندي کړئ',
  call: 'زنګ ووهئ',
  whatsapp: 'واټس اپ',
  directions: 'لارښوونه',
  status: 'حالت',
  fee: 'فیس',
  inspectionFee: 'د کتنې فیس: ۵۰۰ کلدارې',
  logout: 'وتل',
  deleteAccount: 'حساب ړنګول',
  supportHelp: 'د پیښور مرستندویه څانګه',
  verifiedBadge: 'تصدیق شوی استاد',
  kycVerification: 'د استاد پېژندنه او تصدیق',
  describeProblem: 'ستونزه ولیکئ یا غږیز پیغام واستوئ',
  voiceNotePrompt: 'استاد لپاره په پښتو یا اردو کې غږ ثبت کړئ',
  recordVoiceNote: 'د غږ ثبتولو لپاره کیکاږئ',
  stopRecording: 'ثبت ودرول',
  playVoiceNote: 'غږ اوریدل',
  confirmBooking: 'د فوري مرستې غوښتنه وکړئ',
  selectLocality: 'د پیښور سیمه وټاکئ',
  searchingUstads: 'نږدې استادانو ته پیغام استول کیږي...',
  ustadAssigned: 'استاد وټاکل شو',
  ustadArrived: 'استاد ځای ته ورسید',
  inProgress: 'د کار جوړونه روانه ده',
  jobCompleted: 'کار په خیر پای ته ورسید',
  availableLeads: 'نږدې شته کارونه',
  acceptLead: 'کار قبول کړئ',
  activeJob: 'روان کار',
  cashSettled: 'نغدې روپۍ وصول شوې',
  submitSettlement: 'کار پای ته رسول او نغدې اخیستل',
  collectCash: 'نغدې پیسې ترلاسه کړئ',
  userProfile: 'زما پروفایل',
  phone: 'د ټلیفون شمیره',
  locality: 'د پیښور سیمه',
  language: 'د اپلیکیشن ژبه',
  emergencyHotline: 'بیړنۍ مرستندویه شمیره',
};

export const TRANSLATION_MAP: Record<Language, Translations> = { en, ur, ps };

interface I18nContextType {
  language: Language;
  t: Translations;
  setLanguage: (lang: Language) => Promise<void>;
  isRTL: boolean;
}

const I18nContext = createContext<I18nContextType>({
  language: 'en',
  t: en,
  setLanguage: async () => {},
  isRTL: false,
});

const LANGUAGE_KEY = 'korkar_selected_language';

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLangState] = useState<Language>('en');

  useEffect(() => {
    AsyncStorage.getItem(LANGUAGE_KEY).then((saved) => {
      if (saved === 'en' || saved === 'ur' || saved === 'ps') {
        setLangState(saved);
      }
    });
  }, []);

  const setLanguage = async (newLang: Language) => {
    setLangState(newLang);
    await AsyncStorage.setItem(LANGUAGE_KEY, newLang);
  };

  const isRTL = language === 'ur' || language === 'ps';

  return (
    <I18nContext.Provider
      value={{
        language,
        t: TRANSLATION_MAP[language],
        setLanguage,
        isRTL,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export const useTranslation = () => useContext(I18nContext);
