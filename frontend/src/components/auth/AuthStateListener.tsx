import { useEffect } from 'react'
import { useAppDispatch } from '@store/index'
import { getCurrentUser } from '@store/slices/authSlice'
import { authService } from '@/lib/supabase'

export function AuthStateListener() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    // Listen for auth state changes
    const {
      data: { subscription },
    } = authService.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        // User signed in, refresh the user data
        dispatch(getCurrentUser())
      } else if (event === 'SIGNED_OUT') {
        // User signed out, the store will be cleared by the auth slice
      } else if (event === 'TOKEN_REFRESHED' && session?.user) {
        // Token refreshed, optionally refresh user data
        dispatch(getCurrentUser())
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [dispatch])

  return null // This component doesn't render anything
}