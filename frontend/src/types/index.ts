// User Types
export interface User {
  id: string;
  email: string;
  userType: 'creator' | 'brand';
  profile: CreatorProfile | BrandProfile;
  createdAt: string;
  updatedAt: string;
}

export interface CreatorProfile {
  id: string;
  userId: string;
  displayName: string;
  bio?: string;
  avatar?: string;
  socialConnections: SocialConnection[];
  audienceMetrics: AudienceMetrics;
  contentCategories: string[];
  isVerified: boolean;
}

export interface BrandProfile {
  id: string;
  userId: string;
  companyName: string;
  description?: string;
  logo?: string;
  website?: string;
  industry: string;
  fundingStage: 'pre-seed' | 'seed' | 'series-a' | 'series-b' | 'series-c' | 'public';
  idealCustomerProfile: string;
  equityOfferRange: {
    min: number;
    max: number;
  };
}

export interface SocialConnection {
  id?: string;
  platform: 'youtube' | 'tiktok' | 'instagram' | 'twitter' | 'twitch';
  username: string;
  followers: number;
  isConnected: boolean;
  lastSync?: string;
  created_at?: string;
  updated_at?: string;
}

// Matching Types
export interface Match {
  id: string;
  creatorId: string;
  brandId: string;
  audienceFitScore: number;
  status: 'pending' | 'liked' | 'passed' | 'mutual';
  createdAt: string;
  updatedAt: string;
}

export interface SwipeCard {
  id: string;
  type: 'creator' | 'brand';
  profile: CreatorProfile | BrandProfile;
  audienceFitScore?: number;
  matchReasons: string[];
}

// Chat Types
export interface ChatThread {
  id: string;
  participants: string[];
  lastMessage?: Message;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Agreement {
  id: string;
  match_id?: string;
  status: 'draft' | 'pending_signatures' | 'signed' | 'cancelled' | 'expired';
  terms?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

export interface AudienceMetrics {
  id: string;
  creator_id: string;
  totalFollowers: number;
  avgEngagementRate: number;
  demographics: {
    ageGroups: Record<string, number>;
    genders: Record<string, number>;
    locations: Record<string, number>;
  };
  contentPerformance: {
    avgViews: number;
    avgLikes: number;
    avgComments: number;
    avgShares: number;
  };
  created_at?: string;
}

export interface Message {
  id: string;
  threadId: string;
  senderId: string;
  content: string;
  type: 'text' | 'proposal' | 'agreement';
  metadata?: Record<string, unknown>;
  createdAt: string;
  created_at?: string;
}

export interface EquityProposal {
  id: string;
  threadId: string;
  proposerId: string;
  equityPercentage: number;
  vestingSchedule: VestingSchedule;
  terms: string;
  status: 'pending' | 'accepted' | 'rejected' | 'countered';
  createdAt: string;
}

export interface VestingSchedule {
  duration: number; // in months
  cliffPeriod: number; // in months
  type: 'linear' | 'milestone-based';
  milestones?: Milestone[];
}

export interface Milestone {
  id: string;
  description: string;
  equityPercentage: number;
  deadline?: string;
  isCompleted: boolean;
}

// Partnership Types
export interface Partnership {
  id: string;
  creatorId: string;
  brandId: string;
  agreementId: string;
  status: 'active' | 'completed' | 'terminated';
  metrics: PartnershipMetrics;
  createdAt: string;
  updatedAt: string;
}

export interface PartnershipMetrics {
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  equityValue: number;
}

// Navigation Types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Onboarding: { userType: 'creator' | 'brand' };
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Discovery: undefined;
  Matches: undefined;
  Chat: undefined;
  Profile: undefined;
};

export type OnboardingStackParamList = {
  Welcome: { userType: 'creator' | 'brand' };
  ProfileSetup: undefined;
  SocialConnect: undefined;
  BrandQuestionnaire: undefined;
  Complete: undefined;
};

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface SignupForm {
  email: string;
  password: string;
  confirmPassword: string;
  userType: 'creator' | 'brand';
  agreeToTerms?: boolean;
  termsAccepted?: boolean;
}

export interface CreatorOnboardingForm {
  displayName: string;
  bio: string;
  contentCategories: string[];
}

export interface BrandOnboardingForm {
  companyName: string;
  description: string;
  website: string;
  industry: string;
  fundingStage: string;
  idealCustomerProfile: string;
  equityOfferRange: {
    min: number;
    max: number;
  };
}

// API Response Types
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T = unknown> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Error Types
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// Redux Store Types
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface MatchingState {
  cards: SwipeCard[];
  matches: Match[];
  isLoading: boolean;
  error: string | null;
  filters: MatchingFilters;
}

export interface MatchingFilters {
  industries: string[];
  followerRange: {
    min: number;
    max: number;
  };
  engagementRate: {
    min: number;
    max: number;
  };
  equityRange: {
    min: number;
    max: number;
  };
}

export interface ChatState {
  threads: ChatThread[];
  messages: Record<string, Message[]>;
  activeThread: string | null;
  isLoading: boolean;
  error: string | null;
}