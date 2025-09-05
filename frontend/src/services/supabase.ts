import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Supabase configuration
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Auth helper functions
export const authService = {
  getCurrentUser: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  onAuthStateChange: (callback: (event: any, session: any) => void) => {
    return supabase.auth.onAuthStateChange(callback);
  },
};

// Real-time subscriptions
export const realtimeService = {
  subscribeToMessages: (threadId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`messages:${threadId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `threadId=eq.${threadId}`,
        },
        callback
      )
      .subscribe();
  },

  subscribeToMatches: (userId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`matches:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `creatorId=eq.${userId}`,
        },
        callback
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `brandId=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  },

  unsubscribe: (subscription: any) => {
    supabase.removeChannel(subscription);
  },
};

// File upload service
export const fileService = {
  uploadAvatar: async (userId: string, file: Blob | File) => {
    const fileExt = 'jpg'; // You might want to detect this from the file
    const fileName = `${userId}-${Math.random()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(filePath, file);

    if (error) {
      throw error;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    return publicUrl;
  },

  uploadLogo: async (brandId: string, file: Blob | File) => {
    const fileExt = 'jpg'; // You might want to detect this from the file
    const fileName = `${brandId}-${Math.random()}.${fileExt}`;
    const filePath = `logos/${fileName}`;

    const { data, error } = await supabase.storage
      .from('logos')
      .upload(filePath, file);

    if (error) {
      throw error;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('logos')
      .getPublicUrl(filePath);

    return publicUrl;
  },
};

// API helper functions
export const apiService = {
  // Creator profile functions
  createCreatorProfile: async (profile: any) => {
    const { data, error } = await supabase
      .from('creator_profiles')
      .insert([profile])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  updateCreatorProfile: async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('creator_profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Brand profile functions
  createBrandProfile: async (profile: any) => {
    const { data, error } = await supabase
      .from('brand_profiles')
      .insert([profile])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  updateBrandProfile: async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('brand_profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Social connections
  connectSocialAccount: async (connection: any) => {
    const { data, error } = await supabase
      .from('social_connections')
      .insert([connection])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Analytics and metrics
  getAudienceMetrics: async (creatorId: string) => {
    const { data, error } = await supabase
      .from('audience_metrics')
      .select('*')
      .eq('creatorId', creatorId)
      .order('createdAt', { ascending: false })
      .limit(1)
      .single();

    if (error) throw error;
    return data;
  },
};