/**
 * Auth Slice Tests
 */

import { configureStore } from '@reduxjs/toolkit';
import authReducer, {
  loginUser,
  signupUser,
  logoutUser,
  getCurrentUser,
  forgotPassword,
  clearError,
  setUser,
} from '../../../src/store/slices/authSlice';
import { AuthState } from '../../../src/types';
import { createMockUser } from '../../helpers/testHelpers';

// Mock the supabase service
jest.mock('../../../src/services/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
      signUp: jest.fn(),
      signOut: jest.fn(),
      getSession: jest.fn(),
      resetPasswordForEmail: jest.fn(),
    },
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(),
    })),
  },
}));

describe('authSlice', () => {
  let store: any;
  const initialState: AuthState = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  };

  beforeEach(() => {
    store = configureStore({
      reducer: {
        auth: authReducer,
      },
    });
    jest.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const state = store.getState().auth;
      expect(state).toEqual(initialState);
    });
  });

  describe('synchronous actions', () => {
    describe('clearError', () => {
      it('should clear error state', () => {
        // Set an error first
        store.dispatch({
          type: 'auth/loginUser/rejected',
          payload: 'Test error',
        });

        expect(store.getState().auth.error).toBe('Test error');

        // Clear the error
        store.dispatch(clearError());

        expect(store.getState().auth.error).toBeNull();
      });
    });

    describe('setUser', () => {
      it('should set user and authentication state', () => {
        const mockUser = createMockUser();

        store.dispatch(setUser(mockUser));

        const state = store.getState().auth;
        expect(state.user).toEqual(mockUser);
        expect(state.isAuthenticated).toBe(true);
      });

      it('should clear user and authentication state when passed null', () => {
        // First set a user
        const mockUser = createMockUser();
        store.dispatch(setUser(mockUser));

        // Then clear it
        store.dispatch(setUser(null));

        const state = store.getState().auth;
        expect(state.user).toBeNull();
        expect(state.isAuthenticated).toBe(false);
      });
    });
  });

  describe('async thunks', () => {
    describe('loginUser', () => {
      const loginCredentials = {
        email: 'test@example.com',
        password: 'password123',
      };

      it('should handle successful login', async () => {
        const mockUser = createMockUser();
        const mockAuthData = { user: mockUser };
        const mockProfile = mockUser;

        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signInWithPassword.mockResolvedValue({
          data: mockAuthData,
          error: null,
        });
        supabase.from().single.mockResolvedValue({
          data: mockProfile,
          error: null,
        });

        const action = await store.dispatch(loginUser(loginCredentials));

        expect(action.type).toBe('auth/loginUser/fulfilled');
        expect(action.payload).toEqual({
          user: mockUser,
          profile: mockProfile,
        });

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.user).toEqual(mockProfile);
        expect(state.isAuthenticated).toBe(true);
        expect(state.error).toBeNull();
      });

      it('should handle login authentication error', async () => {
        const errorMessage = 'Invalid credentials';
        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signInWithPassword.mockResolvedValue({
          data: null,
          error: { message: errorMessage },
        });

        const action = await store.dispatch(loginUser(loginCredentials));

        expect(action.type).toBe('auth/loginUser/rejected');
        expect(action.payload).toBe(errorMessage);

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.error).toBe(errorMessage);
        expect(state.isAuthenticated).toBe(false);
      });

      it('should handle profile fetch error', async () => {
        const mockUser = createMockUser();
        const mockAuthData = { user: mockUser };
        const profileError = 'Profile not found';

        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signInWithPassword.mockResolvedValue({
          data: mockAuthData,
          error: null,
        });
        supabase.from().single.mockResolvedValue({
          data: null,
          error: { message: profileError },
        });

        const action = await store.dispatch(loginUser(loginCredentials));

        expect(action.type).toBe('auth/loginUser/rejected');
        expect(action.payload).toBe(profileError);
      });

      it('should handle network error', async () => {
        const networkError = 'Network error';
        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signInWithPassword.mockRejectedValue(
          new Error(networkError)
        );

        const action = await store.dispatch(loginUser(loginCredentials));

        expect(action.type).toBe('auth/loginUser/rejected');
        expect(action.payload).toBe(networkError);
      });

      it('should set loading state during login', () => {
        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signInWithPassword.mockImplementation(
          () => new Promise(() => {}) // Never resolves to keep loading
        );

        store.dispatch(loginUser(loginCredentials));

        const state = store.getState().auth;
        expect(state.isLoading).toBe(true);
        expect(state.error).toBeNull();
      });
    });

    describe('signupUser', () => {
      const signupData = {
        email: 'test@example.com',
        password: 'password123',
        userType: 'creator' as const,
      };

      it('should handle successful signup with verification needed', async () => {
        const mockUser = createMockUser();
        const mockAuthData = { user: mockUser, session: null };

        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signUp.mockResolvedValue({
          data: mockAuthData,
          error: null,
        });
        supabase.from().insert().mockResolvedValue({
          error: null,
        });

        const action = await store.dispatch(signupUser(signupData));

        expect(action.type).toBe('auth/signupUser/fulfilled');
        expect(action.payload).toEqual({
          user: mockUser,
          needsVerification: true,
        });

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.error).toBe('Please check your email to verify your account.');
      });

      it('should handle successful signup with immediate session', async () => {
        const mockUser = createMockUser();
        const mockAuthData = { user: mockUser, session: { user: mockUser } };

        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signUp.mockResolvedValue({
          data: mockAuthData,
          error: null,
        });
        supabase.from().insert().mockResolvedValue({
          error: null,
        });

        const action = await store.dispatch(signupUser(signupData));

        expect(action.type).toBe('auth/signupUser/fulfilled');
        expect(action.payload).toEqual({
          user: mockUser,
          needsVerification: false,
        });

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.isAuthenticated).toBe(true);
      });

      it('should handle signup authentication error', async () => {
        const errorMessage = 'Email already exists';
        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signUp.mockResolvedValue({
          data: null,
          error: { message: errorMessage },
        });

        const action = await store.dispatch(signupUser(signupData));

        expect(action.type).toBe('auth/signupUser/rejected');
        expect(action.payload).toBe(errorMessage);

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.error).toBe(errorMessage);
      });

      it('should handle profile creation error', async () => {
        const mockUser = createMockUser();
        const mockAuthData = { user: mockUser, session: null };
        const profileError = 'Profile creation failed';

        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signUp.mockResolvedValue({
          data: mockAuthData,
          error: null,
        });
        supabase.from().insert().mockResolvedValue({
          error: { message: profileError },
        });

        const action = await store.dispatch(signupUser(signupData));

        expect(action.type).toBe('auth/signupUser/rejected');
        expect(action.payload).toBe(profileError);
      });
    });

    describe('logoutUser', () => {
      it('should handle successful logout', async () => {
        // First set a user
        const mockUser = createMockUser();
        store.dispatch(setUser(mockUser));

        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signOut.mockResolvedValue({
          error: null,
        });

        const action = await store.dispatch(logoutUser());

        expect(action.type).toBe('auth/logoutUser/fulfilled');
        expect(action.payload).toBe(true);

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.user).toBeNull();
        expect(state.isAuthenticated).toBe(false);
        expect(state.error).toBeNull();
      });

      it('should handle logout error', async () => {
        const errorMessage = 'Logout failed';
        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.signOut.mockResolvedValue({
          error: { message: errorMessage },
        });

        const action = await store.dispatch(logoutUser());

        expect(action.type).toBe('auth/logoutUser/rejected');
        expect(action.payload).toBe(errorMessage);

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.error).toBe(errorMessage);
      });
    });

    describe('getCurrentUser', () => {
      it('should handle successful user retrieval', async () => {
        const mockUser = createMockUser();
        const mockSession = { session: { user: mockUser } };
        const mockProfile = mockUser;

        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.getSession.mockResolvedValue({
          data: mockSession,
        });
        supabase.from().single.mockResolvedValue({
          data: mockProfile,
          error: null,
        });

        const action = await store.dispatch(getCurrentUser());

        expect(action.type).toBe('auth/getCurrentUser/fulfilled');
        expect(action.payload).toEqual({
          user: mockUser,
          profile: mockProfile,
        });

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.user).toEqual(mockProfile);
        expect(state.isAuthenticated).toBe(true);
      });

      it('should handle no session', async () => {
        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.getSession.mockResolvedValue({
          data: { session: null },
        });

        const action = await store.dispatch(getCurrentUser());

        expect(action.type).toBe('auth/getCurrentUser/fulfilled');
        expect(action.payload).toBeNull();

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.user).toBeNull();
        expect(state.isAuthenticated).toBe(false);
      });

      it('should handle profile fetch error', async () => {
        const mockUser = createMockUser();
        const mockSession = { session: { user: mockUser } };
        const profileError = 'Profile not found';

        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.getSession.mockResolvedValue({
          data: mockSession,
        });
        supabase.from().single.mockResolvedValue({
          data: null,
          error: { message: profileError },
        });

        const action = await store.dispatch(getCurrentUser());

        expect(action.type).toBe('auth/getCurrentUser/rejected');
        expect(action.payload).toBe(profileError);

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.user).toBeNull();
        expect(state.isAuthenticated).toBe(false);
        expect(state.error).toBe(profileError);
      });
    });

    describe('forgotPassword', () => {
      const email = 'test@example.com';

      it('should handle successful password reset request', async () => {
        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.resetPasswordForEmail.mockResolvedValue({
          error: null,
        });

        const action = await store.dispatch(forgotPassword(email));

        expect(action.type).toBe('auth/forgotPassword/fulfilled');
        expect(action.payload).toBe(true);

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.error).toBe('Password reset email sent. Please check your inbox.');
      });

      it('should handle password reset error', async () => {
        const errorMessage = 'Email not found';
        const { supabase } = require('../../../src/services/supabase');
        supabase.auth.resetPasswordForEmail.mockResolvedValue({
          error: { message: errorMessage },
        });

        const action = await store.dispatch(forgotPassword(email));

        expect(action.type).toBe('auth/forgotPassword/rejected');
        expect(action.payload).toBe(errorMessage);

        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.error).toBe(errorMessage);
      });
    });
  });

  describe('state transitions', () => {
    it('should handle multiple async actions correctly', async () => {
      const mockUser = createMockUser();
      
      // Mock successful login
      const { supabase } = require('../../../src/services/supabase');
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });
      supabase.from().single.mockResolvedValue({
        data: mockUser,
        error: null,
      });

      // Login
      await store.dispatch(loginUser({
        email: 'test@example.com',
        password: 'password123',
      }));

      expect(store.getState().auth.isAuthenticated).toBe(true);

      // Mock successful logout
      supabase.auth.signOut.mockResolvedValue({ error: null });

      // Logout
      await store.dispatch(logoutUser());

      expect(store.getState().auth.isAuthenticated).toBe(false);
      expect(store.getState().auth.user).toBeNull();
    });

    it('should handle error clearing between actions', async () => {
      // Set an error
      store.dispatch({
        type: 'auth/loginUser/rejected',
        payload: 'Login error',
      });

      expect(store.getState().auth.error).toBe('Login error');

      // Clear error before next action
      store.dispatch(clearError());

      expect(store.getState().auth.error).toBeNull();

      // Start new action (should not have error)
      const { supabase } = require('../../../src/services/supabase');
      supabase.auth.signInWithPassword.mockImplementation(
        () => new Promise(() => {}) // Keep pending
      );

      store.dispatch(loginUser({
        email: 'test@example.com',
        password: 'password123',
      }));

      const state = store.getState().auth;
      expect(state.error).toBeNull();
      expect(state.isLoading).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('should handle undefined error payloads', async () => {
      const { supabase } = require('../../../src/services/supabase');
      supabase.auth.signInWithPassword.mockRejectedValue({});

      const action = await store.dispatch(loginUser({
        email: 'test@example.com',
        password: 'password123',
      }));

      expect(action.type).toBe('auth/loginUser/rejected');
      expect(action.payload).toBeUndefined();
    });

    it('should handle null user data', () => {
      store.dispatch(setUser(null));

      const state = store.getState().auth;
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });

    it('should handle empty string errors', () => {
      store.dispatch({
        type: 'auth/loginUser/rejected',
        payload: '',
      });

      expect(store.getState().auth.error).toBe('');
    });
  });

  describe('performance', () => {
    it('should not cause state mutations', () => {
      const initialState = store.getState().auth;
      const mockUser = createMockUser();

      store.dispatch(setUser(mockUser));

      // Original state should not be mutated
      expect(initialState.user).toBeNull();
      expect(initialState.isAuthenticated).toBe(false);

      // New state should have the user
      const newState = store.getState().auth;
      expect(newState.user).toEqual(mockUser);
      expect(newState.isAuthenticated).toBe(true);
    });

    it('should handle concurrent async actions', async () => {
      const mockUser = createMockUser();
      const { supabase } = require('../../../src/services/supabase');
      
      // Mock successful responses
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });
      supabase.from().single.mockResolvedValue({
        data: mockUser,
        error: null,
      });

      // Dispatch multiple concurrent login actions
      const promises = [
        store.dispatch(loginUser({ email: '1@test.com', password: 'pass' })),
        store.dispatch(loginUser({ email: '2@test.com', password: 'pass' })),
        store.dispatch(loginUser({ email: '3@test.com', password: 'pass' })),
      ];

      const results = await Promise.all(promises);

      // All should succeed
      results.forEach(result => {
        expect(result.type).toBe('auth/loginUser/fulfilled');
      });

      // Final state should be consistent
      const state = store.getState().auth;
      expect(state.isAuthenticated).toBe(true);
      expect(state.user).toEqual(mockUser);
    });
  });
});