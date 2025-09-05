import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import styled from 'styled-components'
import { toast } from 'react-toastify'

import { useAppDispatch, useAppSelector } from '@store/index'
import { signupUser } from '@store/slices/authSlice'
import type { SignupForm } from '@types/index'

const schema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
  confirmPassword: yup.string().oneOf([yup.ref('password')], 'Passwords must match').required('Confirm password is required'),
  userType: yup.string().oneOf(['creator', 'brand']).required('Please select an account type'),
  termsAccepted: yup.boolean().oneOf([true], 'You must accept the terms').required(),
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

const Select = styled.select`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 1rem;
  background: white;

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

const ErrorText = styled.span`
  color: #ef4444;
  font-size: 0.875rem;
`

const CheckboxGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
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

export default function SignupPage() {
  const dispatch = useAppDispatch()
  const { isLoading, error } = useAppSelector(state => state.auth)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>({
    resolver: yupResolver(schema),
  })

  const onSubmit = async (data: SignupForm) => {
    try {
      await dispatch(signupUser(data)).unwrap()
      toast.success('Account created! Please check your email to verify your account.')
    } catch (err) {
      toast.error('Failed to create account. Please try again.')
    }
  }

  return (
    <div>
      <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: '#374151' }}>
        Create Your Account
      </h2>

      {error && <ErrorText style={{ display: 'block', marginBottom: '1rem' }}>{error}</ErrorText>}

      <Form onSubmit={handleSubmit(onSubmit)}>
        <FormGroup>
          <Label htmlFor="userType">Account Type</Label>
          <Select {...register('userType')} id="userType">
            <option value="">Select account type</option>
            <option value="creator">Creator</option>
            <option value="brand">Brand</option>
          </Select>
          {errors.userType && <ErrorText>{errors.userType.message}</ErrorText>}
        </FormGroup>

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
            type="password"
            id="password"
            placeholder="Create a password"
            autoComplete="new-password"
          />
          {errors.password && <ErrorText>{errors.password.message}</ErrorText>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            {...register('confirmPassword')}
            type="password"
            id="confirmPassword"
            placeholder="Confirm your password"
            autoComplete="new-password"
          />
          {errors.confirmPassword && <ErrorText>{errors.confirmPassword.message}</ErrorText>}
        </FormGroup>

        <CheckboxGroup>
          <input {...register('termsAccepted')} type="checkbox" id="terms" />
          <Label htmlFor="terms" style={{ fontWeight: 'normal' }}>
            I agree to the Terms of Service and Privacy Policy
          </Label>
        </CheckboxGroup>
        {errors.termsAccepted && <ErrorText>{errors.termsAccepted.message}</ErrorText>}

        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </Form>

      <LinkText>
        Already have an account? <Link to="/auth/login">Sign in</Link>
      </LinkText>
    </div>
  )
}