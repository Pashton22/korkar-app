import { supabase } from '../lib/supabase';
import { ServiceCategory, WorkerLead, ActiveJob, Technician } from '../types';
import { SERVICE_CATEGORIES, INITIAL_WORKER_LEADS, DEFAULT_TECHNICIAN } from '../data/mockData';

export interface CreateBookingPayload {
  customerId?: string;
  serviceId?: string;
  serviceName: string;
  locality: string;
  streetAddress: string;
  description: string;
  hasVoiceNote?: boolean;
  voiceNoteUrl?: string;
  voiceDuration?: string;
  customerName?: string;
  customerPhone?: string;
}

export const SupabaseService = {
  /**
   * Fetch services from Supabase (korkar_services / services) or fallback to mock data
   */
  async getServices(): Promise<ServiceCategory[]> {
    try {
      // Try korkar_services first
      let { data, error } = await supabase
        .from('korkar_services')
        .select('*')
        .order('name', { ascending: true });

      if (error || !data || data.length === 0) {
        // Fallback check to services
        const fallback = await supabase.from('services').select('*');
        if (!fallback.error && fallback.data && fallback.data.length > 0) {
          data = fallback.data;
        }
      }

      if (!data || data.length === 0) {
        return SERVICE_CATEGORIES;
      }

      return data.map((item: any) => ({
        id: item.id,
        name: item.name,
        priceStarting: item.price_starting || 'From PKR 500',
        icon: item.icon || 'handyman',
        description: item.description || '',
      }));
    } catch {
      return SERVICE_CATEGORIES;
    }
  },

  /**
   * Create a new booking in Supabase (korkar_bookings table)
   */
  async createBooking(payload: CreateBookingPayload) {
    const newBooking: any = {
      customer_id: payload.customerId,
      customer_name: payload.customerName || 'Ahmad Shah',
      customer_phone: payload.customerPhone || '+92 300 1234567',
      service_id: payload.serviceId || 'electrician',
      service_name: payload.serviceName,
      locality: payload.locality,
      street_address: payload.streetAddress,
      description: payload.description,
      has_voice_note: payload.hasVoiceNote || false,
      voice_note_url: payload.voiceNoteUrl || null,
      voice_duration: payload.voiceDuration || '0:15',
      status: 'pending',
      inspection_fee: 500,
      estimated_price: 'PKR 1,500',
    };

    try {
      // Insert into dedicated korkar_bookings table
      let { data, error } = await supabase
        .from('korkar_bookings')
        .insert([newBooking])
        .select()
        .single();

      if (error) {
        console.log('Supabase insert note:', error.message);
        return {
          id: 'demo_' + Date.now(),
          ...newBooking,
        };
      }

      return data;
    } catch (err: any) {
      console.log('Supabase createBooking exception:', err.message);
      return {
        id: 'demo_' + Date.now(),
        ...newBooking,
      };
    }
  },

  /**
   * Listen for real-time status updates on a specific customer booking (for Radar Screen)
   */
  subscribeToBooking(bookingId: string, onUpdate: (updatedBooking: any) => void) {
    const channel = supabase
      .channel(`korkar_booking_${bookingId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'korkar_bookings',
          filter: `id=eq.${bookingId}`,
        },
        (payload) => {
          onUpdate(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  /**
   * Fetch all pending worker leads from Supabase
   */
  async getPendingBookings(): Promise<WorkerLead[]> {
    try {
      let { data, error } = await supabase
        .from('korkar_bookings')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        return INITIAL_WORKER_LEADS;
      }

      return data.map((item: any) => ({
        id: item.id,
        serviceName: item.service_name || 'Home Service',
        serviceCategory: item.service_name || 'Maintenance',
        icon: item.service_id === 'plumbing' ? 'plumbing' : 'electrical-services',
        locality: item.locality || 'Hayatabad',
        distance: '1.2 km away',
        timeAgo: 'Just now',
        isUrgent: item.is_urgent || false,
        price: item.estimated_price || 'PKR 1,500',
        customerNote: item.description || 'Inspection and repair needed',
        hasVoiceNote: item.has_voice_note || false,
        voiceNoteUrl: item.voice_note_url || undefined,
        voiceDuration: item.voice_duration || '0:15',
        customerName: item.customer_name || 'Ahmad Shah',
        phone: item.customer_phone || '+92 300 1234567',
      }));
    } catch {
      return INITIAL_WORKER_LEADS;
    }
  },

  /**
   * Subscribe to new incoming leads for Worker Feed
   */
  subscribeToIncomingLeads(onNewLead: (lead: WorkerLead) => void) {
    const channel = supabase
      .channel('korkar_incoming_leads')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'korkar_bookings',
        },
        (payload) => {
          const item = payload.new;
          if (item.status === 'pending') {
            onNewLead({
              id: item.id,
              serviceName: item.service_name,
              serviceCategory: item.service_name,
              icon: item.service_id === 'plumbing' ? 'plumbing' : 'electrical-services',
              locality: item.locality,
              distance: 'Nearby',
              timeAgo: 'Just now',
              isUrgent: item.is_urgent || false,
              price: item.estimated_price || 'PKR 1,500',
              customerNote: item.description || 'Service request',
              hasVoiceNote: item.has_voice_note || false,
              voiceNoteUrl: item.voice_note_url || undefined,
              voiceDuration: item.voice_duration || '0:15',
              customerName: item.customer_name || 'Customer',
              phone: item.customer_phone || '+92 300 1234567',
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  /**
   * Worker accepts a job atomically via RPC or fallback update
   */
  async acceptJob(bookingId: string, technician: Technician = DEFAULT_TECHNICIAN) {
    try {
      // 1. First attempt atomic RPC (prevents double acceptance race condition)
      const { data: rpcData, error: rpcError } = await supabase.rpc('accept_booking', {
        p_booking_id: bookingId,
      });

      if (!rpcError && rpcData) {
        return rpcData;
      }

      // 2. Direct fallback update
      let { data, error } = await supabase
        .from('korkar_bookings')
        .update({
          status: 'accepted',
          technician_id: technician.id,
          technician_name: technician.name,
          technician_phone: technician.phone,
          technician_rating: technician.rating,
          updated_at: new Date().toISOString(),
        })
        .eq('id', bookingId)
        .select()
        .single();

      return data;
    } catch (err: any) {
      console.log('Supabase acceptJob error:', err.message);
    }
  },

  /**
   * Update active job status (e.g. arrived)
   */
  async updateJobStatus(bookingId: string, status: 'arrived' | 'working' | 'completed') {
    try {
      await supabase
        .from('korkar_bookings')
        .update({
          status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', bookingId);
    } catch (err: any) {
      console.log('Supabase updateJobStatus error:', err.message);
    }
  },

  /**
   * Complete job with cash settlement amount
   */
  async completeJobWithSettlement(bookingId: string, finalCashAmount: number) {
    try {
      const { data, error } = await supabase
        .from('korkar_bookings')
        .update({
          status: 'completed',
          final_cash_amount: finalCashAmount,
          updated_at: new Date().toISOString(),
        })
        .eq('id', bookingId)
        .select()
        .single();

      if (error) {
        await supabase
          .from('bookings')
          .update({
            status: 'completed',
            final_cash_amount: finalCashAmount,
            updated_at: new Date().toISOString(),
          })
          .eq('id', bookingId);
      }
      return data;
    } catch (err: any) {
      console.log('Supabase completeJob error:', err.message);
    }
  },
};
