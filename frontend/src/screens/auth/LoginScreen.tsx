import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';

// Redux
import { useAppDispatch, useAppSelector } from '../../store';
import { loginUser, clearError } from '../../store/slices/authSlice';

// Components
import { Button, Input, Typography } from '../../components/atoms';

// Types
interface LoginForm {
  email: string;
  password: string;
}

// Theme
import { theme } from '../../theme';
import { colors } from '../../theme/colors';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: ${colors.background};
  position: relative;
`;

const BackgroundGradient = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%);
  opacity: 0.1;
  pointer-events: none;
`;

const ContentContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: ${theme.spacing.xl}px;
  max-width: 400px;
  margin: 0 auto;
  width: 100%;
  
  @media (max-width: 768px) {
    padding: ${theme.spacing.lg}px;
  }
`;

const HeaderContainer = styled.div`
  text-align: center;
  margin-bottom: ${theme.spacing['2xl']}px;
`;

const FormContainer = styled.form`
  margin-bottom: ${theme.spacing.xl}px;
`;

const FooterContainer = styled.div`
  text-align: center;
  margin-top: ${theme.spacing.xl}px;
`;

const LinkButton = styled.button`
  background: none;
  border: none;
  padding: ${theme.spacing.sm}px;
  cursor: pointer;
  transition: opacity 0.2s ease;
  
  &:hover {
    opacity: 0.8;
  }
`;

const ErrorContainer = styled.div`
  margin-bottom: ${theme.spacing.base}px;
  padding: ${theme.spacing.base}px;
  background-color: rgba(255, 0, 0, 0.1);
  border-radius: ${theme.borderRadius.base}px;
  border-left: 4px solid ${colors.error};
`;

const LoginCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: ${theme.borderRadius.xl}px;
  padding: ${theme.spacing['2xl']}px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  
  @media (max-width: 768px) {
    padding: ${theme.spacing.xl}px;
  }
`;

// Validation schema
const loginSchema = yup.object().shape({
  email: yup
    .string()
    .email('Please enter a valid email address')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

export const LoginScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      dispatch(clearError());
      const result = await dispatch(loginUser(data));
      
      if (loginUser.fulfilled.match(result)) {
        // Navigation will be handled by AppRouter based on auth state
      } else if (loginUser.rejected.match(result)) {
        alert('Login Failed: ' + (result.payload as string));
      }
    } catch (err) {
      alert('Error: An unexpected error occurred');
    }
  };

  const handleForgotPassword = () => {
    navigate('/auth/forgot-password');
  };

  const handleSignup = () => {
    navigate('/auth/signup');
  };

  return (
    <Container>
      <BackgroundGradient />
      <ContentContainer>
        <HeaderContainer>
          <Typography variant="h1" color="primary" align="center">
            Welcome Back
          </Typography>
          <Typography variant="body1" color="textSecondary" align="center" style={{ marginTop: theme.spacing.sm + 'px' }}>
            Sign in to continue discovering amazing partnership opportunities
          </Typography>
        </HeaderContainer>

        <LoginCard>
          {error && (
            <ErrorContainer>
              <Typography variant="body2" color="error">
                {error}
              </Typography>
            </ErrorContainer>
          )}

          <FormContainer onSubmit={handleSubmit(onSubmit)}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Email Address"
                  placeholder="Enter your email"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  onBlur={onBlur}
                  error={errors.email?.message}
                  type="email"
                  autoComplete="email"
                  variant="glass"
                  required
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Password"
                  placeholder="Enter your password"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  onBlur={onBlur}
                  error={errors.password?.message}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  variant="glass"
                  required
                  rightIcon={
                    <LinkButton type="button" onClick={() => setShowPassword(!showPassword)}>
                      <Typography variant="caption" color="primary">
                        {showPassword ? 'Hide' : 'Show'}
                      </Typography>
                    </LinkButton>
                  }
                />
              )}
            />

            <Button
              variant="primary"
              size="large"
              fullWidth
              type="submit"
              loading={isLoading}
              style={{ marginTop: theme.spacing.lg + 'px' }}
            >
              Sign In
            </Button>
          </FormContainer>

          <FooterContainer>
            <LinkButton type="button" onClick={handleForgotPassword}>
              <Typography variant="body2" color="primary">
                Forgot your password?
              </Typography>
            </LinkButton>
          </FooterContainer>
        </LoginCard>

        <FooterContainer>
          <Typography variant="body1" color="textSecondary" align="center">
            Don't have an account?
          </Typography>
          <LinkButton type="button" onClick={handleSignup}>
            <Typography variant="button" color="primary">
              Sign Up
            </Typography>
          </LinkButton>
        </FooterContainer>
      </ContentContainer>
    </Container>
  );
};