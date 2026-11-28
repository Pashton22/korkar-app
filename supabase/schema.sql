-- ====================================================================
-- KORKAR (Peshawar Home Service Pro) - Production Security & Auth Schema
-- Phase 1: Security, Auth & Data Integrity
-- ====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Services Table (Public read-only catalog)
CREATE TABLE IF NOT EXISTS public.korkar_services (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    price_starting TEXT NOT NULL,
    icon TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Seed core Peshawar services
INSERT INTO public.korkar_services (id, name, price_starting, icon, description)
VALUES 
    ('electrician', 'Electrician', 'From PKR 500', 'electrical-services', 'Wiring, switchboard, fans, breaker box, UPS setup & troubleshooting'),
    ('plumber', 'Plumber', 'From PKR 500', 'plumbing', 'Pipe leaks, sanitary fitting, geyser repair, water pump & tank installation'),
    ('ac_tech', 'AC Technician', 'From PKR 800', 'ac-unit', 'AC deep service, gas refill, inverter troubleshooting & master cleaning'),
    ('cleaner', 'Deep Cleaner', 'From PKR 1,200', 'cleaning-services', 'Full house sanitization, kitchen degreasing, sofa & carpet shampooing'),
    ('painter', 'Painter', 'From PKR 1,000', 'format-paint', 'Interior & exterior wall painting, weather sheet, texture & damp treatment'),
    ('carpenter', 'Carpenter', 'From PKR 600', 'handyman', 'Door locks, hinges, wardrobe repairs, custom woodwork & furniture assembly')
ON CONFLICT (id) DO UPDATE 
SET name = EXCLUDED.name,
    price_starting = EXCLUDED.price_starting,
    icon = EXCLUDED.icon,
    description = EXCLUDED.description;

-- 3. User & Technician Profiles Table (Linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.korkar_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL DEFAULT 'User',
    phone TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('customer', 'worker', 'admin')),
    locality TEXT DEFAULT 'Hayatabad, Peshawar',
    rating NUMERIC(2,1) DEFAULT 5.0,
    completed_jobs INTEGER DEFAULT 0,
    specialty TEXT,
    vehicle TEXT,
    is_verified BOOLEAN DEFAULT false,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Bookings Table (Strict foreign keys and access tracking)
CREATE TABLE IF NOT EXISTS public.korkar_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    service_id TEXT REFERENCES public.korkar_services(id),
    service_name TEXT NOT NULL,
    locality TEXT NOT NULL,
    street_address TEXT NOT NULL,
    description TEXT,
    has_voice_note BOOLEAN DEFAULT false,
    voice_note_url TEXT,
    voice_duration TEXT DEFAULT '0:15',
    is_urgent BOOLEAN DEFAULT false,
    estimated_price TEXT DEFAULT 'PKR 1,500',
    inspection_fee NUMERIC DEFAULT 500,
    final_cash_amount NUMERIC,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'arrived', 'working', 'completed', 'cancelled')),
    technician_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    technician_name TEXT,
    technician_phone TEXT,
    technician_rating NUMERIC(2,1),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_korkar_bookings_customer_id ON public.korkar_bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_korkar_bookings_technician_id ON public.korkar_bookings(technician_id);
CREATE INDEX IF NOT EXISTS idx_korkar_bookings_status ON public.korkar_bookings(status);
CREATE INDEX IF NOT EXISTS idx_korkar_bookings_locality ON public.korkar_bookings(locality);
CREATE INDEX IF NOT EXISTS idx_korkar_profiles_role ON public.korkar_profiles(role);

-- 5. Atomic Booking Acceptance RPC (Prevents race conditions)
CREATE OR REPLACE FUNCTION public.accept_booking(p_booking_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking public.korkar_bookings%ROWTYPE;
  v_worker public.korkar_profiles%ROWTYPE;
BEGIN
  -- Verify caller authentication
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Verify worker role and profile
  SELECT * INTO v_worker FROM public.korkar_profiles WHERE id = auth.uid();
  IF NOT FOUND OR v_worker.role != 'worker' THEN
    RAISE EXCEPTION 'Only registered technicians can accept bookings';
  END IF;

  -- Atomic update with row lock
  UPDATE public.korkar_bookings
  SET 
    status = 'accepted',
    technician_id = auth.uid(),
    technician_name = v_worker.full_name,
    technician_phone = v_worker.phone,
    technician_rating = v_worker.rating,
    updated_at = now()
  WHERE id = p_booking_id AND status = 'pending'
  RETURNING * INTO v_booking;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking is no longer available or already accepted by another technician';
  END IF;

  RETURN to_jsonb(v_booking);
END;
$$;

-- 6. Trigger to automatically handle profile creation on Auth Sign-Up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.korkar_profiles (id, full_name, phone, role, locality, is_verified)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'Korkar User'),
    COALESCE(new.phone, new.raw_user_meta_data->>'phone', ''),
    COALESCE(new.raw_user_meta_data->>'role', 'customer'),
    COALESCE(new.raw_user_meta_data->>'locality', 'Hayatabad, Peshawar'),
    COALESCE((new.raw_user_meta_data->>'role' = 'customer'), false)
  )
  ON CONFLICT (id) DO UPDATE
  SET full_name = EXCLUDED.full_name,
      phone = EXCLUDED.phone;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 7. Row Level Security (RLS) Configuration
ALTER TABLE public.korkar_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.korkar_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.korkar_bookings ENABLE ROW LEVEL SECURITY;

-- Clean existing policies
DO $$
BEGIN
    DROP POLICY IF EXISTS "Allow public read access to korkar_services" ON public.korkar_services;
    DROP POLICY IF EXISTS "Anyone can view services" ON public.korkar_services;
    
    DROP POLICY IF EXISTS "Allow public read access to korkar_profiles" ON public.korkar_profiles;
    DROP POLICY IF EXISTS "Allow public write access to korkar_profiles" ON public.korkar_profiles;
    DROP POLICY IF EXISTS "Users can read own profile" ON public.korkar_profiles;
    DROP POLICY IF EXISTS "Users can update own profile" ON public.korkar_profiles;
    DROP POLICY IF EXISTS "Public can view technician profiles" ON public.korkar_profiles;

    DROP POLICY IF EXISTS "Allow public read access to korkar_bookings" ON public.korkar_bookings;
    DROP POLICY IF EXISTS "Allow public insert to korkar_bookings" ON public.korkar_bookings;
    DROP POLICY IF EXISTS "Allow public update to korkar_bookings" ON public.korkar_bookings;
    DROP POLICY IF EXISTS "Customers can view their own bookings" ON public.korkar_bookings;
    DROP POLICY IF EXISTS "Customers can insert their own bookings" ON public.korkar_bookings;
    DROP POLICY IF EXISTS "Customers can update their own bookings" ON public.korkar_bookings;
    DROP POLICY IF EXISTS "Workers can view pending leads or assigned jobs" ON public.korkar_bookings;
    DROP POLICY IF EXISTS "Workers can update their assigned jobs" ON public.korkar_bookings;
END $$;

-- Policies for korkar_services: Anyone can read services
CREATE POLICY "Anyone can view services"
ON public.korkar_services FOR SELECT
USING (true);

-- Policies for korkar_profiles
CREATE POLICY "Users can read own profile"
ON public.korkar_profiles FOR SELECT
TO authenticated
USING ((select auth.uid()) = id);

CREATE POLICY "Users can update own profile"
ON public.korkar_profiles FOR UPDATE
TO authenticated
USING ((select auth.uid()) = id)
WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Public can view technician profiles"
ON public.korkar_profiles FOR SELECT
TO authenticated
USING (role = 'worker');

-- Policies for korkar_bookings:
-- A) Customers can view and insert their own bookings
CREATE POLICY "Customers can view their own bookings"
ON public.korkar_bookings FOR SELECT
TO authenticated
USING ((select auth.uid()) = customer_id);

CREATE POLICY "Customers can insert their own bookings"
ON public.korkar_bookings FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = customer_id);

CREATE POLICY "Customers can update their own bookings"
ON public.korkar_bookings FOR UPDATE
TO authenticated
USING ((select auth.uid()) = customer_id)
WITH CHECK ((select auth.uid()) = customer_id);

-- B) Workers can view pending leads or their assigned jobs
CREATE POLICY "Workers can view pending leads or assigned jobs"
ON public.korkar_bookings FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.korkar_profiles
    WHERE id = (select auth.uid()) AND role = 'worker'
  )
  AND (
    status = 'pending' OR technician_id = (select auth.uid())
  )
);

CREATE POLICY "Workers can update their assigned jobs"
ON public.korkar_bookings FOR UPDATE
TO authenticated
USING (technician_id = (select auth.uid()))
WITH CHECK (technician_id = (select auth.uid()));

-- 8. Storage Configuration for Audio Notes (Private Bucket + Ephemeral Cleanup)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'voice-notes',
  'voice-notes',
  false,
  10485760, -- 10 MB limit
  ARRAY['audio/m4a', 'audio/mp4', 'audio/aac', 'audio/mpeg', 'audio/wav', 'audio/x-m4a']
)
ON CONFLICT (id) DO UPDATE SET public = false;

-- Storage RLS
CREATE POLICY "Authenticated users can upload voice notes"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'voice-notes');

CREATE POLICY "Authenticated users can access voice notes"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'voice-notes');

-- 9. Realtime Publication
ALTER TABLE public.korkar_bookings REPLICA IDENTITY FULL;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'korkar_bookings'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.korkar_bookings;
  END IF;
END $$;
