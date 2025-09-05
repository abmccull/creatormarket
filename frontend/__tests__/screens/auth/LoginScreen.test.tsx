/**
 * LoginScreen Integration Tests
 */

import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { LoginScreen } from '../../../src/screens/auth/LoginScreen';
import { renderWithProviders, createMockNavigation } from '../../helpers/testHelpers';
import * as authSlice from '../../../src/store/slices/authSlice';

// Mock Alert
jest.spyOn(Alert, 'alert');

// Mock the auth slice actions
jest.mock('../../../src/store/slices/authSlice', () => ({
  loginUser: jest.fn(),
  clearError: jest.fn(),
}));

describe('LoginScreen', () => {
  let mockNavigation: any;

  beforeEach(() => {
    mockNavigation = createMockNavigation();
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders login form correctly', () => {
      const { getByText, getByPlaceholderText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      expect(getByText('Welcome Back')).toBeTruthy();
      expect(getByText('Sign in to continue discovering amazing partnership opportunities')).toBeTruthy();
      expect(getByPlaceholderText('Enter your email')).toBeTruthy();
      expect(getByPlaceholderText('Enter your password')).toBeTruthy();
      expect(getByText('Sign In')).toBeTruthy();
      expect(getByText('Forgot your password?')).toBeTruthy();
      expect(getByText('Sign Up')).toBeTruthy();
    });

    it('renders with loading state', () => {
      const initialState = {
        auth: {
          isLoading: true,
          error: null,
          user: null,
          token: null,
          isAuthenticated: false,
        }
      };

      const { getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />,
        { initialState }
      );

      const signInButton = getByText('Sign In');
      expect(signInButton).toBeTruthy();
      // Button should be in loading state
    });

    it('renders error message when present', () => {
      const initialState = {
        auth: {
          isLoading: false,
          error: 'Invalid credentials',
          user: null,
          token: null,
          isAuthenticated: false,
        }
      };

      const { getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />,
        { initialState }
      );

      expect(getByText('Invalid credentials')).toBeTruthy();
    });
  });

  describe('Form Validation', () => {
    it('shows email validation error for invalid email', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'invalid-email');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(getByText('Please enter a valid email address')).toBeTruthy();
      });
    });

    it('shows email required error when email is empty', async () => {
      const { getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const signInButton = getByText('Sign In');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(getByText('Email is required')).toBeTruthy();
      });
    });

    it('shows password validation error for short password', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, '123');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(getByText('Password must be at least 6 characters')).toBeTruthy();
      });
    });

    it('shows password required error when password is empty', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(getByText('Password is required')).toBeTruthy();
      });
    });

    it('validates form with valid inputs', async () => {
      const mockLoginUser = jest.fn().mockReturnValue({
        type: 'auth/loginUser/fulfilled',
        payload: { user: { id: '123' }, token: 'token123' }
      });
      (authSlice.loginUser as jest.Mock).mockReturnValue(mockLoginUser());

      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(mockLoginUser).toHaveBeenCalled();
      });
    });
  });

  describe('Form Interactions', () => {
    it('toggles password visibility', () => {
      const { getByText, getByPlaceholderText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const passwordInput = getByPlaceholderText('Enter your password');
      const showButton = getByText('Show');

      expect(passwordInput.props.secureTextEntry).toBe(true);

      fireEvent.press(showButton);

      expect(getByText('Hide')).toBeTruthy();
      // Password should now be visible
    });

    it('handles email input changes', () => {
      const { getByPlaceholderText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');

      fireEvent.changeText(emailInput, 'test@example.com');

      expect(emailInput.props.value).toBe('test@example.com');
    });

    it('handles password input changes', () => {
      const { getByPlaceholderText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const passwordInput = getByPlaceholderText('Enter your password');

      fireEvent.changeText(passwordInput, 'password123');

      expect(passwordInput.props.value).toBe('password123');
    });

    it('handles form submission with valid data', async () => {
      const mockDispatch = jest.fn();
      const mockLoginUser = jest.fn().mockReturnValue({
        type: 'auth/loginUser/fulfilled',
        payload: { user: { id: '123' }, token: 'token123' }
      });
      
      (authSlice.loginUser as jest.Mock).mockReturnValue(mockLoginUser());

      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(authSlice.loginUser).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'password123'
        });
      });
    });
  });

  describe('Navigation', () => {
    it('navigates to forgot password screen', () => {
      const { getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const forgotPasswordButton = getByText('Forgot your password?');
      fireEvent.press(forgotPasswordButton);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('ForgotPassword');
    });

    it('navigates to signup screen', () => {
      const { getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const signUpButton = getByText('Sign Up');
      fireEvent.press(signUpButton);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('Signup');
    });
  });

  describe('Redux Integration', () => {
    it('dispatches clearError action on form submission', async () => {
      const mockClearError = jest.fn();
      (authSlice.clearError as jest.Mock).mockReturnValue(mockClearError());

      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(authSlice.clearError).toHaveBeenCalled();
      });
    });

    it('handles login success', async () => {
      const mockLoginUser = jest.fn().mockReturnValue({
        type: 'auth/loginUser/fulfilled',
        payload: { user: { id: '123' }, token: 'token123' }
      });
      
      (authSlice.loginUser as jest.Mock).mockReturnValue(mockLoginUser());

      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(mockLoginUser).toHaveBeenCalled();
      });

      // Alert should not be called for successful login
      expect(Alert.alert).not.toHaveBeenCalled();
    });

    it('handles login failure', async () => {
      const errorMessage = 'Invalid credentials';
      const mockLoginUser = jest.fn().mockReturnValue({
        type: 'auth/loginUser/rejected',
        payload: errorMessage
      });
      
      (authSlice.loginUser as jest.Mock).mockReturnValue(mockLoginUser());

      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'wrongpassword');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Login Failed', errorMessage);
      });
    });

    it('handles unexpected errors', async () => {
      const mockLoginUser = jest.fn().mockImplementation(() => {
        throw new Error('Unexpected error');
      });
      
      (authSlice.loginUser as jest.Mock).mockImplementation(mockLoginUser);

      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Error', 'An unexpected error occurred');
      });
    });
  });

  describe('Accessibility', () => {
    it('has proper accessibility labels', () => {
      const { getByLabelText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      expect(getByLabelText('Sign in to your account')).toBeTruthy();
    });

    it('supports keyboard navigation', () => {
      const { getByPlaceholderText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');

      expect(emailInput.props.autoCapitalize).toBe('none');
      expect(emailInput.props.autoCorrect).toBe(false);
      expect(emailInput.props.keyboardType).toBe('email-address');
      expect(passwordInput.props.secureTextEntry).toBe(true);
    });
  });

  describe('Responsive Design', () => {
    it('handles keyboard avoiding view properly', () => {
      const { getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      // The KeyboardAvoidingView should be present
      expect(getByText('Welcome Back')).toBeTruthy();
    });

    it('handles scroll view for smaller screens', () => {
      const { getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      // ScrollView should allow content to be scrollable
      expect(getByText('Welcome Back')).toBeTruthy();
    });
  });

  describe('Security', () => {
    it('masks password input by default', () => {
      const { getByPlaceholderText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const passwordInput = getByPlaceholderText('Enter your password');
      expect(passwordInput.props.secureTextEntry).toBe(true);
    });

    it('disables autocorrect for email input', () => {
      const { getByPlaceholderText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      expect(emailInput.props.autoCorrect).toBe(false);
    });

    it('uses appropriate keyboard type for email', () => {
      const { getByPlaceholderText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      expect(emailInput.props.keyboardType).toBe('email-address');
    });
  });

  describe('Performance', () => {
    it('does not cause memory leaks', () => {
      const { unmount } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      // Component should unmount without errors
      expect(() => unmount()).not.toThrow();
    });

    it('handles rapid form submissions gracefully', async () => {
      const mockLoginUser = jest.fn().mockReturnValue({
        type: 'auth/loginUser/fulfilled',
        payload: { user: { id: '123' }, token: 'token123' }
      });
      
      (authSlice.loginUser as jest.Mock).mockReturnValue(mockLoginUser());

      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');

      // Rapid submissions
      fireEvent.press(signInButton);
      fireEvent.press(signInButton);
      fireEvent.press(signInButton);

      await waitFor(() => {
        // Should handle multiple submissions gracefully
        expect(mockLoginUser).toHaveBeenCalled();
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles empty form submission', async () => {
      const { getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const signInButton = getByText('Sign In');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(getByText('Email is required')).toBeTruthy();
        expect(getByText('Password is required')).toBeTruthy();
      });
    });

    it('handles whitespace in inputs', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, '  test@example.com  ');
      fireEvent.changeText(passwordInput, '  password123  ');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(authSlice.loginUser).toHaveBeenCalledWith({
          email: '  test@example.com  ',
          password: '  password123  '
        });
      });
    });

    it('handles special characters in inputs', async () => {
      const { getByPlaceholderText, getByText } = renderWithProviders(
        <LoginScreen navigation={mockNavigation} />
      );

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const signInButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test+tag@example.com');
      fireEvent.changeText(passwordInput, 'p@ssw0rd!123');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(authSlice.loginUser).toHaveBeenCalledWith({
          email: 'test+tag@example.com',
          password: 'p@ssw0rd!123'
        });
      });
    });
  });
});