import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { authService } from '@/lib/supabase'
import { creatorService, brandService } from '@services/api'
import type { User } from '@supabase/supabase-js'
import type { CreatorProfile, BrandProfile, LoginForm, SignupForm } from '@models/index'
import { getUnknownErrorMessage } from '@/utils/errors'

interface AuthState {
  user: User | null
  profile: CreatorProfile | BrandProfile | null
  userType: 'creator' | 'brand' | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  needsOnboarding: boolean
}

const initialState: AuthState = {
  user: null,
  profile: null,
  userType: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  needsOnboarding: false,
}

// Async thunks for authentication
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: LoginForm, { rejectWithValue }) => {
    try {
      const { data, error } = await authService.signIn(credentials.email, credentials.password)

      if (error) {
        return rejectWithValue(error.message)
      }

      if (!data.user) {
        return rejectWithValue('No user data received')
      }

      // Try to fetch user profile to determine user type
      let profile = null
      let userType: 'creator' | 'brand' | null = null

      try {
        // Try creator profile first
        const creatorProfile = await creatorService.getByUserId(data.user.id)
        profile = creatorProfile
        userType = 'creator'
      } catch {
        // If creator profile fails, try brand profile
        try {
          const brandProfile = await brandService.getByUserId(data.user.id)
          profile = brandProfile
          userType = 'brand'
        } catch {
          // No profile found - user needs onboarding
        }
      }

      return {
        user: data.user,
        profile,
        userType,
        needsOnboarding: !profile,
      }
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
    }
  }
)

export const signupUser = createAsyncThunk(
  'auth/signupUser',
  async (userData: SignupForm, { rejectWithValue }) => {
    try {
      const { data, error } = await authService.signUp(userData.email, userData.password, {
        userType: userData.userType,
      })

      if (error) {
        return rejectWithValue(error.message)
      }

      return {
        user: data.user,
        userType: userData.userType,
        needsVerification: !data.session,
        needsOnboarding: true,
      }
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
    }
  }
)

export const signInWithGoogle = createAsyncThunk(
  'auth/signInWithGoogle',
  async (_, { rejectWithValue }) => {
    try {
      const { data, error } = await authService.signInWithGoogle()

      if (error) {
        return rejectWithValue(error.message)
      }

      return data
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
    }
  }
)

export const signInWithLinkedIn = createAsyncThunk(
  'auth/signInWithLinkedIn',
  async (_, { rejectWithValue }) => {
    try {
      const { data, error } = await authService.signInWithLinkedIn()

      if (error) {
        return rejectWithValue(error.message)
      }

      return data
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
    }
  }
)

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      const { error } = await authService.signOut()
      if (error) {
        return rejectWithValue(error.message)
      }
      return true
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
    }
  }
)

export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const { user, error } = await authService.getCurrentUser()

      if (error) {
        if (/session missing/i.test(error.message)) {
          return null
        }
        return rejectWithValue(error.message)
      }

      if (!user) {
        return null
      }

      // Try to fetch user profile to determine user type
      let profile = null
      let userType: 'creator' | 'brand' | null = null

      try {
        // Try creator profile first
        const creatorProfile = await creatorService.getByUserId(user.id)
        profile = creatorProfile
        userType = 'creator'
      } catch {
        // If creator profile fails, try brand profile
        try {
          const brandProfile = await brandService.getByUserId(user.id)
          profile = brandProfile
          userType = 'brand'
        } catch {
          // No profile found - user needs onboarding
        }
      }

      return {
        user,
        profile,
        userType,
        needsOnboarding: !profile,
      }
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
    }
  }
)

export const forgotPassword = createAsyncThunk(
  'auth/forgotPassword',
  async (email: string, { rejectWithValue }) => {
    try {
      const { error } = await authService.resetPassword(email)
      if (error) {
        return rejectWithValue(error.message)
      }
      return true
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
    }
  }
)

export const updatePassword = createAsyncThunk(
  'auth/updatePassword',
  async (password: string, { rejectWithValue }) => {
    try {
      const { error } = await authService.updatePassword(password)
      if (error) {
        return rejectWithValue(error.message)
      }
      return true
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
    }
  }
)

export const completeOnboarding = createAsyncThunk(
  'auth/completeOnboarding',
  async (
    { userType, profileData }: { userType: 'creator' | 'brand'; profileData: Record<string, unknown> },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as { auth: AuthState }
      const userId = state.auth.user?.id

      if (!userId) {
        return rejectWithValue('No user ID found')
      }

      let profile
      if (userType === 'creator') {
        profile = await creatorService.create({
          user_id: userId,
          ...profileData,
        } as unknown as Omit<CreatorProfile, 'id' | 'created_at' | 'updated_at'>)
      } else {
        profile = await brandService.create({
          user_id: userId,
          ...profileData,
        } as unknown as Omit<BrandProfile, 'id' | 'created_at' | 'updated_at'>)
      }

      return {
        profile,
        userType,
        needsOnboarding: false,
      }
    } catch (error: unknown) {
      return rejectWithValue(getUnknownErrorMessage(error))
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: state => {
      state.error = null
    },
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload
      state.isAuthenticated = !!action.payload
    },
    setProfile: (state, action: PayloadAction<CreatorProfile | BrandProfile | null>) => {
      state.profile = action.payload
      state.needsOnboarding = !action.payload
    },
    setUserType: (state, action: PayloadAction<'creator' | 'brand' | null>) => {
      state.userType = action.payload
    },
    resetAuthState: () => initialState,
  },
  extraReducers: builder => {
    // Login
    builder
      .addCase(loginUser.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.profile = action.payload.profile
        state.userType = action.payload.userType
        state.isAuthenticated = true
        state.needsOnboarding = action.payload.needsOnboarding
        state.error = null
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Signup
    builder
      .addCase(signupUser.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.userType = action.payload.userType
        state.needsOnboarding = action.payload.needsOnboarding
        if (action.payload.needsVerification) {
          state.error = 'Please check your email to verify your account.'
        } else {
          state.isAuthenticated = true
        }
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Social login
    builder
      .addCase(signInWithGoogle.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(signInWithGoogle.fulfilled, state => {
        state.isLoading = false
        // The actual login will be handled by the auth state change listener
      })
      .addCase(signInWithGoogle.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    builder
      .addCase(signInWithLinkedIn.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(signInWithLinkedIn.fulfilled, state => {
        state.isLoading = false
        // The actual login will be handled by the auth state change listener
      })
      .addCase(signInWithLinkedIn.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Logout
    builder
      .addCase(logoutUser.pending, state => {
        state.isLoading = true
      })
      .addCase(logoutUser.fulfilled, () => {
        return initialState
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Get current user
    builder
      .addCase(getCurrentUser.pending, state => {
        state.isLoading = true
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.error = null
        if (action.payload) {
          state.user = action.payload.user
          state.profile = action.payload.profile
          state.userType = action.payload.userType
          state.isAuthenticated = true
          state.needsOnboarding = action.payload.needsOnboarding
        } else {
          state.user = null
          state.profile = null
          state.userType = null
          state.isAuthenticated = false
          state.needsOnboarding = false
        }
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.isLoading = false
        state.user = null
        state.profile = null
        state.userType = null
        state.isAuthenticated = false
        state.needsOnboarding = false
        state.error = action.payload as string
      })

    // Forgot password
    builder
      .addCase(forgotPassword.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(forgotPassword.fulfilled, state => {
        state.isLoading = false
        state.error = 'Password reset email sent. Please check your inbox.'
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Update password
    builder
      .addCase(updatePassword.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updatePassword.fulfilled, state => {
        state.isLoading = false
        state.error = 'Password updated successfully.'
      })
      .addCase(updatePassword.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })

    // Complete onboarding
    builder
      .addCase(completeOnboarding.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(completeOnboarding.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = action.payload.profile
        state.userType = action.payload.userType
        state.needsOnboarding = action.payload.needsOnboarding
        state.error = null
      })
      .addCase(completeOnboarding.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
  },
})

export const { clearError, setUser, setProfile, setUserType, resetAuthState } = authSlice.actions
export default authSlice.reducer