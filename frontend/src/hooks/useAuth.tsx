import { createContext, useContext, useEffect, ReactNode } from 'react'
import { useAppDispatch, useAppSelector } from '@store/index'
import { getCurrentUser, setUser } from '@store/slices/authSlice'
import { authService } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch()
  const { user, isAuthenticated, isLoading } = useAppSelector(state => state.auth)

  useEffect(() => {
    // Set up auth state listener
    const {
      data: { subscription },
    } = authService.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          dispatch(setUser(session.user))
          // Get updated user profile
          dispatch(getCurrentUser())
        }
      } else if (event === 'SIGNED_OUT') {
        dispatch(setUser(null))
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [dispatch])

  const signOut = async () => {
    await authService.signOut()
  }

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}