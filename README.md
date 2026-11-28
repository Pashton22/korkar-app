# Korkar (کور کار) — Peshawar Home Services Marketplace

> On-demand home services marketplace engineered for Peshawar & Khyber Pakhtunkhwa (KPK), Pakistan. Built with **React Native 0.86**, **Expo SDK 57**, **Supabase**, and **TypeScript**.

---

## 🚀 Quick Start for Developers

### 1. Prerequisites
- **Node.js**: v20 or higher (LTS recommended)
- **npm** or **yarn**
- **Expo Go** app on your physical mobile device (Android / iOS) or an emulator (Android Studio / Xcode)

### 2. Installation
```bash
# Clone the repository
git clone <repository-url>
cd kk_app

# Install dependencies
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory (ask the project admin for the active keys):
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Running the Development Server
```bash
# Start Expo development server
npx expo start

# Key shortcuts in the terminal:
# - Press 'a' to launch on Android emulator
# - Press 'i' to launch on iOS simulator
# - Scan the terminal QR code with the Expo Go app on your phone
```

---

## 🏗 Architecture & Project Structure

```
kk_app/
├── App.tsx                     # Main App component & screen state navigator
├── app.json                    # Expo configuration (bundle id: com.korkar.peshawar)
├── eas.json                    # EAS Build configuration (Android APK & App Bundle)
├── supabase/
│   └── schema.sql              # Database schema, RLS policies, RPC functions
├── src/
│   ├── components/             # Reusable UI components (BottomNav, RadarAnimation, VoiceRecorder, etc.)
│   ├── data/                   # Mock data & fallback catalogs
│   ├── i18n/                   # Translations (English, Urdu اردو, Pashto پښتو)
│   ├── lib/
│   │   └── supabase.ts         # Supabase client initialization & session storage
│   ├── screens/
│   │   ├── auth/               # PhoneLogin, OtpVerification, ProfileSetup, AuthPortal
│   │   ├── common/             # AccountScreen, support dialer
│   │   ├── customer/           # HomeScreen, BookingScreen, RadarScreen, AssignedScreen, BookingHistory
│   │   └── worker/             # WorkerFeedScreen, ActiveJobScreen, TechnicianKycScreen
│   ├── services/
│   │   ├── audioService.ts     # Voice note recording & streaming via Supabase Storage
│   │   ├── authService.ts      # Phone OTP authentication & profile management
│   │   ├── locationService.ts  # GPS location & Peshawar locality distance engine
│   │   └── supabaseService.ts  # Bookings queries, live subscriptions & atomic RPC dispatch
│   ├── theme/                  # Brand colors & design tokens
│   └── types/                  # TypeScript interface definitions
```

---

## 🔑 Key Features & Flows

1. **Dual Portals**:
   - **Customer Portal**: Select service, record voice note in Pashto/Urdu, broadcast request to nearby Ustads in Peshawar, track real-time acceptance.
   - **Worker (Ustad) Portal**: View incoming jobs in nearby localities (Hayatabad, University Town, Ring Road, etc.), listen to audio briefs, claim jobs atomically, complete KYC.
2. **Audio Voice Notes**:
   - Powered by `expo-audio` / `expo-av`. Records `.m4a` files, uploads to the Supabase `voice-notes` storage bucket, and streams directly in the worker feed.
3. **Atomic Booking Dispatch**:
   - PostgreSQL RPC function `accept_booking` locks rows at the database level to prevent race conditions and double-booking.
4. **Trilingual Localization**:
   - Built-in support for English, Urdu (`ur`), and Pashto (`ps`).

---

## 🛠 Database & Supabase Setup

If configuring a new Supabase environment:
1. Open your Supabase SQL Editor.
2. Execute the queries in `supabase/schema.sql`.
3. Ensure a storage bucket named `voice-notes` exists with public or authenticated read access.
