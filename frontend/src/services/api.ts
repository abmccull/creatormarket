import { supabase } from '@/lib/supabase'
import type {
  CreatorProfile,
  BrandProfile,
  Match,
  Message,
  Agreement,
  SocialConnection,
  AudienceMetrics,
} from '@types/index'

// Creator profile functions
export const creatorService = {
  create: async (profile: Omit<CreatorProfile, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('creator_profiles')
      .insert([profile])
      .select()
      .single()

    if (error) throw error
    return data
  },

  update: async (id: string, updates: Partial<CreatorProfile>) => {
    const { data, error } = await supabase
      .from('creator_profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  getById: async (id: string) => {
    const { data, error } = await supabase
      .from('creator_profiles')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  getByUserId: async (userId: string) => {
    const { data, error } = await supabase
      .from('creator_profiles')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error) throw error
    return data
  },

  search: async (filters: {
    niches?: string[]
    minFollowers?: number
    maxFollowers?: number
    platforms?: string[]
    location?: string
    limit?: number
    offset?: number
  }) => {
    let query = supabase.from('creator_profiles').select('*')

    if (filters.niches?.length) {
      query = query.overlaps('niches', filters.niches)
    }

    if (filters.minFollowers) {
      query = query.gte('total_followers', filters.minFollowers)
    }

    if (filters.maxFollowers) {
      query = query.lte('total_followers', filters.maxFollowers)
    }

    if (filters.platforms?.length) {
      query = query.overlaps('platforms', filters.platforms)
    }

    if (filters.location) {
      query = query.ilike('location', `%${filters.location}%`)
    }

    query = query
      .order('total_followers', { ascending: false })
      .range(filters.offset || 0, (filters.offset || 0) + (filters.limit || 20) - 1)

    const { data, error } = await query

    if (error) throw error
    return data
  },

  getDiscoveryCards: async (userId: string, excludeIds: string[] = []) => {
    let query = supabase
      .from('creator_profiles')
      .select('*')
      .neq('user_id', userId)
      .eq('is_active', true)

    if (excludeIds.length > 0) {
      query = query.not('id', 'in', `(${excludeIds.join(',')})`)
    }

    const { data, error } = await query.order('created_at', { ascending: false }).limit(20)

    if (error) throw error
    return data
  },
}

// Brand profile functions
export const brandService = {
  create: async (profile: Omit<BrandProfile, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('brand_profiles')
      .insert([profile])
      .select()
      .single()

    if (error) throw error
    return data
  },

  update: async (id: string, updates: Partial<BrandProfile>) => {
    const { data, error } = await supabase
      .from('brand_profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  getById: async (id: string) => {
    const { data, error } = await supabase
      .from('brand_profiles')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  getByUserId: async (userId: string) => {
    const { data, error } = await supabase
      .from('brand_profiles')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error) throw error
    return data
  },

  search: async (filters: {
    industries?: string[]
    companySize?: string[]
    budgetRange?: [number, number]
    location?: string
    limit?: number
    offset?: number
  }) => {
    let query = supabase.from('brand_profiles').select('*')

    if (filters.industries?.length) {
      query = query.overlaps('industries', filters.industries)
    }

    if (filters.companySize?.length) {
      query = query.in('company_size', filters.companySize)
    }

    if (filters.budgetRange) {
      query = query
        .gte('budget_min', filters.budgetRange[0])
        .lte('budget_max', filters.budgetRange[1])
    }

    if (filters.location) {
      query = query.ilike('location', `%${filters.location}%`)
    }

    query = query
      .order('created_at', { ascending: false })
      .range(filters.offset || 0, (filters.offset || 0) + (filters.limit || 20) - 1)

    const { data, error } = await query

    if (error) throw error
    return data
  },

  getDiscoveryCards: async (userId: string, excludeIds: string[] = []) => {
    let query = supabase
      .from('brand_profiles')
      .select('*')
      .neq('user_id', userId)
      .eq('is_active', true)

    if (excludeIds.length > 0) {
      query = query.not('id', 'in', `(${excludeIds.join(',')})`)
    }

    const { data, error } = await query.order('created_at', { ascending: false }).limit(20)

    if (error) throw error
    return data
  },
}

// Match functions
export const matchService = {
  create: async (match: Omit<Match, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase.from('matches').insert([match]).select().single()

    if (error) throw error
    return data
  },

  getByUserId: async (userId: string) => {
    const { data, error } = await supabase
      .from('matches')
      .select(
        `
        *,
        creator:creator_profiles(*),
        brand:brand_profiles(*)
      `
      )
      .or(`creator_id.eq.${userId},brand_id.eq.${userId}`)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  updateStatus: async (id: string, status: Match['status']) => {
    const { data, error } = await supabase
      .from('matches')
      .update({ status })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  checkExistingMatch: async (creatorId: string, brandId: string) => {
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .eq('creator_id', creatorId)
      .eq('brand_id', brandId)
      .maybeSingle()

    if (error) throw error
    return data
  },
}

// Message functions
export const messageService = {
  create: async (message: Omit<Message, 'id' | 'created_at'>) => {
    const { data, error } = await supabase.from('messages').insert([message]).select().single()

    if (error) throw error
    return data
  },

  getByThreadId: async (threadId: string, limit = 50, offset = 0) => {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('thread_id', threadId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error
    return data.reverse() // Reverse to show oldest first
  },

  markAsRead: async (messageIds: string[]) => {
    const { data, error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .in('id', messageIds)
      .select()

    if (error) throw error
    return data
  },

  getUnreadCount: async (userId: string) => {
    const { count, error } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .neq('sender_id', userId)
      .eq('is_read', false)

    if (error) throw error
    return count || 0
  },
}

// Agreement functions
export const agreementService = {
  create: async (agreement: Omit<Agreement, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('agreements')
      .insert([agreement])
      .select()
      .single()

    if (error) throw error
    return data
  },

  update: async (id: string, updates: Partial<Agreement>) => {
    const { data, error } = await supabase
      .from('agreements')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  getById: async (id: string) => {
    const { data, error } = await supabase
      .from('agreements')
      .select(
        `
        *,
        creator:creator_profiles(*),
        brand:brand_profiles(*)
      `
      )
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  getByUserId: async (userId: string) => {
    const { data, error } = await supabase
      .from('agreements')
      .select(
        `
        *,
        creator:creator_profiles(*),
        brand:brand_profiles(*)
      `
      )
      .or(`creator_id.eq.${userId},brand_id.eq.${userId}`)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  updateStatus: async (id: string, status: Agreement['status']) => {
    const { data, error } = await supabase
      .from('agreements')
      .update({ status })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },
}

// Social connection functions
export const socialService = {
  connect: async (connection: Omit<SocialConnection, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('social_connections')
      .insert([connection])
      .select()
      .single()

    if (error) throw error
    return data
  },

  getByUserId: async (userId: string) => {
    const { data, error } = await supabase
      .from('social_connections')
      .select('*')
      .eq('user_id', userId)

    if (error) throw error
    return data
  },

  update: async (id: string, updates: Partial<SocialConnection>) => {
    const { data, error } = await supabase
      .from('social_connections')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  disconnect: async (id: string) => {
    const { error } = await supabase.from('social_connections').delete().eq('id', id)

    if (error) throw error
  },
}

// Analytics functions
export const analyticsService = {
  getAudienceMetrics: async (creatorId: string) => {
    const { data, error } = await supabase
      .from('audience_metrics')
      .select('*')
      .eq('creator_id', creatorId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) throw error
    return data
  },

  updateAudienceMetrics: async (
    creatorId: string,
    metrics: Omit<AudienceMetrics, 'id' | 'creator_id' | 'created_at'>
  ) => {
    const { data, error } = await supabase
      .from('audience_metrics')
      .upsert([{ creator_id: creatorId, ...metrics }])
      .select()
      .single()

    if (error) throw error
    return data
  },

  getDashboardStats: async (userId: string) => {
    // Get matches count
    const { count: matchesCount } = await supabase
      .from('matches')
      .select('*', { count: 'exact', head: true })
      .or(`creator_id.eq.${userId},brand_id.eq.${userId}`)
      .eq('status', 'matched')

    // Get agreements count
    const { count: agreementsCount } = await supabase
      .from('agreements')
      .select('*', { count: 'exact', head: true })
      .or(`creator_id.eq.${userId},brand_id.eq.${userId}`)

    // Get unread messages count
    const { count: unreadMessages } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .neq('sender_id', userId)
      .eq('is_read', false)

    return {
      matches: matchesCount || 0,
      agreements: agreementsCount || 0,
      unreadMessages: unreadMessages || 0,
    }
  },
}