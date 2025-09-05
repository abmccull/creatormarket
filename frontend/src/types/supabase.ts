export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      creator_profiles: {
        Row: {
          id: string
          user_id: string
          display_name: string
          bio: string | null
          avatar_url: string | null
          location: string | null
          niches: string[]
          platforms: string[]
          total_followers: number
          engagement_rate: number
          avg_views: number
          collaboration_types: string[]
          rate_per_post: number | null
          rate_per_video: number | null
          equity_interest: boolean
          min_equity_percentage: number | null
          portfolio_links: string[]
          is_verified: boolean
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          display_name: string
          bio?: string | null
          avatar_url?: string | null
          location?: string | null
          niches: string[]
          platforms: string[]
          total_followers?: number
          engagement_rate?: number
          avg_views?: number
          collaboration_types: string[]
          rate_per_post?: number | null
          rate_per_video?: number | null
          equity_interest?: boolean
          min_equity_percentage?: number | null
          portfolio_links?: string[]
          is_verified?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          display_name?: string
          bio?: string | null
          avatar_url?: string | null
          location?: string | null
          niches?: string[]
          platforms?: string[]
          total_followers?: number
          engagement_rate?: number
          avg_views?: number
          collaboration_types?: string[]
          rate_per_post?: number | null
          rate_per_video?: number | null
          equity_interest?: boolean
          min_equity_percentage?: number | null
          portfolio_links?: string[]
          is_verified?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      brand_profiles: {
        Row: {
          id: string
          user_id: string
          company_name: string
          description: string | null
          logo_url: string | null
          website_url: string | null
          location: string | null
          industries: string[]
          company_size: string
          annual_revenue: string | null
          target_demographics: string[]
          marketing_goals: string[]
          budget_min: number | null
          budget_max: number | null
          equity_offerings: boolean
          max_equity_percentage: number | null
          collaboration_types: string[]
          preferred_platforms: string[]
          is_verified: boolean
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          company_name: string
          description?: string | null
          logo_url?: string | null
          website_url?: string | null
          location?: string | null
          industries: string[]
          company_size: string
          annual_revenue?: string | null
          target_demographics: string[]
          marketing_goals: string[]
          budget_min?: number | null
          budget_max?: number | null
          equity_offerings?: boolean
          max_equity_percentage?: number | null
          collaboration_types: string[]
          preferred_platforms: string[]
          is_verified?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          company_name?: string
          description?: string | null
          logo_url?: string | null
          website_url?: string | null
          location?: string | null
          industries?: string[]
          company_size?: string
          annual_revenue?: string | null
          target_demographics?: string[]
          marketing_goals?: string[]
          budget_min?: number | null
          budget_max?: number | null
          equity_offerings?: boolean
          max_equity_percentage?: number | null
          collaboration_types?: string[]
          preferred_platforms?: string[]
          is_verified?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      matches: {
        Row: {
          id: string
          creator_id: string
          brand_id: string
          status: 'pending' | 'matched' | 'declined' | 'expired'
          initiated_by: 'creator' | 'brand'
          creator_interested: boolean
          brand_interested: boolean
          match_score: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          brand_id: string
          status?: 'pending' | 'matched' | 'declined' | 'expired'
          initiated_by: 'creator' | 'brand'
          creator_interested?: boolean
          brand_interested?: boolean
          match_score?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          brand_id?: string
          status?: 'pending' | 'matched' | 'declined' | 'expired'
          initiated_by?: 'creator' | 'brand'
          creator_interested?: boolean
          brand_interested?: boolean
          match_score?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          thread_id: string
          sender_id: string
          content: string
          message_type: 'text' | 'image' | 'file' | 'system'
          file_url: string | null
          file_name: string | null
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          thread_id: string
          sender_id: string
          content: string
          message_type?: 'text' | 'image' | 'file' | 'system'
          file_url?: string | null
          file_name?: string | null
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          thread_id?: string
          sender_id?: string
          content?: string
          message_type?: 'text' | 'image' | 'file' | 'system'
          file_url?: string | null
          file_name?: string | null
          is_read?: boolean
          created_at?: string
        }
      }
      chat_threads: {
        Row: {
          id: string
          creator_id: string
          brand_id: string
          last_message_id: string | null
          last_message_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          brand_id: string
          last_message_id?: string | null
          last_message_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          brand_id?: string
          last_message_id?: string | null
          last_message_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      agreements: {
        Row: {
          id: string
          match_id: string
          creator_id: string
          brand_id: string
          title: string
          description: string
          terms: Json
          status: 'draft' | 'pending_review' | 'negotiating' | 'approved' | 'signed' | 'active' | 'completed' | 'cancelled'
          signed_by_creator: boolean
          signed_by_brand: boolean
          creator_signature: string | null
          brand_signature: string | null
          contract_url: string | null
          created_at: string
          updated_at: string
          signed_at: string | null
        }
        Insert: {
          id?: string
          match_id: string
          creator_id: string
          brand_id: string
          title: string
          description: string
          terms: Json
          status?: 'draft' | 'pending_review' | 'negotiating' | 'approved' | 'signed' | 'active' | 'completed' | 'cancelled'
          signed_by_creator?: boolean
          signed_by_brand?: boolean
          creator_signature?: string | null
          brand_signature?: string | null
          contract_url?: string | null
          created_at?: string
          updated_at?: string
          signed_at?: string | null
        }
        Update: {
          id?: string
          match_id?: string
          creator_id?: string
          brand_id?: string
          title?: string
          description?: string
          terms?: Json
          status?: 'draft' | 'pending_review' | 'negotiating' | 'approved' | 'signed' | 'active' | 'completed' | 'cancelled'
          signed_by_creator?: boolean
          signed_by_brand?: boolean
          creator_signature?: string | null
          brand_signature?: string | null
          contract_url?: string | null
          created_at?: string
          updated_at?: string
          signed_at?: string | null
        }
      }
      social_connections: {
        Row: {
          id: string
          user_id: string
          platform: 'instagram' | 'tiktok' | 'youtube' | 'twitter' | 'linkedin' | 'twitch'
          username: string
          profile_url: string
          followers_count: number | null
          following_count: number | null
          is_verified: boolean
          is_active: boolean
          last_synced_at: string | null
          access_token: string | null
          refresh_token: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          platform: 'instagram' | 'tiktok' | 'youtube' | 'twitter' | 'linkedin' | 'twitch'
          username: string
          profile_url: string
          followers_count?: number | null
          following_count?: number | null
          is_verified?: boolean
          is_active?: boolean
          last_synced_at?: string | null
          access_token?: string | null
          refresh_token?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          platform?: 'instagram' | 'tiktok' | 'youtube' | 'twitter' | 'linkedin' | 'twitch'
          username?: string
          profile_url?: string
          followers_count?: number | null
          following_count?: number | null
          is_verified?: boolean
          is_active?: boolean
          last_synced_at?: string | null
          access_token?: string | null
          refresh_token?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      audience_metrics: {
        Row: {
          id: string
          creator_id: string
          platform: string
          followers_count: number
          following_count: number
          posts_count: number
          avg_likes: number
          avg_comments: number
          avg_shares: number
          engagement_rate: number
          audience_demographics: Json
          created_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          platform: string
          followers_count: number
          following_count: number
          posts_count: number
          avg_likes: number
          avg_comments: number
          avg_shares: number
          engagement_rate: number
          audience_demographics: Json
          created_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          platform?: string
          followers_count?: number
          following_count?: number
          posts_count?: number
          avg_likes?: number
          avg_comments?: number
          avg_shares?: number
          engagement_rate?: number
          audience_demographics?: Json
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}