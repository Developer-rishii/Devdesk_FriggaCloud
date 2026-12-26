import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { FormInput } from '../components/common/FormInput.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { getApiErrorMessage } from '../services/api.js';
import { registerFormSchema } from '../utils/authValidation.js';

export function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  async function onSubmit(values) {
    setServerError('');
    try {
      await registerAccount(values);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          'Unable to create account. Please try again.',
        ),
      );
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join DevDesk to manage projects, tasks, and bugs"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Alert message={serverError} />

        <FormInput
          id="name"
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Rushikesh Sawarkar"
          error={errors.name?.message}
          {...register('name')}
        />

        <FormInput
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <FormInput
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" loading={isSubmitting} className="w-full">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-indigo-600 hover:text-indigo-500"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
