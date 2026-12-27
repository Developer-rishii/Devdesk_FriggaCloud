import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { getApiErrorMessage } from '../services/api.js';
import { forgotPasswordRequest } from '../services/authService.js';

const forgotSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export function ForgotPasswordPage() {
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit({ email }) {
    setServerError('');
    setSuccessMessage('');
    try {
      const data = await forgotPasswordRequest(email);
      setSuccessMessage(data.message);
    } catch (error) {
      setServerError(getApiErrorMessage(error, 'Unable to process request.'));
    }
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email to receive password reset instructions"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Alert type="error" message={serverError} />
        <Alert type="success" message={successMessage} />

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-xs font-medium text-light-on-surface">
            Email address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@devdesk.dev"
            className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            {...register('email')}
          />
          {errors.email && (
            <p className="text-xs text-light-error">{errors.email.message}</p>
          )}
        </div>

        <Button type="submit" loading={isSubmitting} className="w-full rounded-xl">
          {isSubmitting ? 'Sending instructions...' : 'Send reset instructions'}
        </Button>
      </form>

      <p className="text-center text-xs text-light-on-surface-variant">
        Remembered your password?{' '}
        <Link to="/login" className="font-medium text-light-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
