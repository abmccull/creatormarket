import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import styled from 'styled-components'
import { toast } from 'react-toastify'

import { useAppDispatch, useAppSelector } from '@store/index'
import { loginUser, signInWithGoogle, signInWithLinkedIn } from '@store/slices/authSlice'
import type { LoginForm } from '@models/index'

const schema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().required('Password is required'),
})

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`

const Label = styled.label`
  font-weight: 500;
  color: #374151;
`

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`

const Button = styled.button`
  padding: 0.75rem;
  background-color: #667eea;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background-color: #5a67d8;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`

const SocialButton = styled(Button)`
  background-color: white;
  color: #374151;
  border: 1px solid #d1d5db;

  &:hover {
    background-color: #f9fafb;
  }
`

const ErrorText = styled.span`
  color: #ef4444;
  font-size: 0.875rem;
`

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 1rem 0;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: #d1d5db;
  }
`

const LinkText = styled.div`
  text-align: center;
  margin-top: 1rem;

  a {
    color: #667eea;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const { isLoading, error } = useAppSelector(state => state.auth)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: yupResolver(schema),
  })

  const onSubmit = async (data: LoginForm) => {
    try {
      await dispatch(loginUser(data)).unwrap()
      toast.success('Welcome back!')
    } catch (err) {
      toast.error('Failed to sign in. Please check your credentials.')
    }
  }

  const handleGoogleSignIn = async () => {
    try {
      await dispatch(signInWithGoogle()).unwrap()
    } catch (err) {
      toast.error('Failed to sign in with Google')
    }
  }

  const handleLinkedInSignIn = async () => {
    try {
      await dispatch(signInWithLinkedIn()).unwrap()
    } catch (err) {
      toast.error('Failed to sign in with LinkedIn')
    }
  }

  return (
    <div>
      <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: '#374151' }}>
        Welcome Back
      </h2>

      {error && <ErrorText style={{ display: 'block', marginBottom: '1rem' }}>{error}</ErrorText>}

      <Form onSubmit={handleSubmit(onSubmit)}>
        <FormGroup>
          <Label htmlFor="email">Email</Label>
          <Input
            {...register('email')}
            type="email"
            id="email"
            placeholder="Enter your email"
            autoComplete="email"
          />
          {errors.email && <ErrorText>{errors.email.message}</ErrorText>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="password">Password</Label>
          <Input
            {...register('password')}
            type={showPassword ? 'text' : 'password'}
            id="password"
            placeholder="Enter your password"
            autoComplete="current-password"
          />
          <button type="button" onClick={() => setShowPassword(current => !current)}>
            {showPassword ? 'Hide password' : 'Show password'}
          </button>
          {errors.password && <ErrorText>{errors.password.message}</ErrorText>}
        </FormGroup>

        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign In'}
        </Button>
      </Form>

      <Divider>
        <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>or continue with</span>
      </Divider>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <SocialButton type="button" onClick={handleGoogleSignIn} disabled={isLoading}>
          Continue with Google
        </SocialButton>
        <SocialButton type="button" onClick={handleLinkedInSignIn} disabled={isLoading}>
          Continue with LinkedIn
        </SocialButton>
      </div>

      <LinkText>
        <Link to="/auth/forgot-password">Forgot your password?</Link>
      </LinkText>

      <LinkText>
        Don&apos;t have an account? <Link to="/auth/signup">Sign up</Link>
      </LinkText>
    </div>
  )
}