import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { useToast } from '../hooks/useToast.js';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { getApiErrorMessage } from '../services/api.js';
import { resetPasswordRequest } from '../services/authService.js';

const resetSchema = z.object({
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password cannot exceed 128 characters'),
});

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();
  const toast = useToast();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '' },
  });

  async function onSubmit({ password }) {
    setServerError('');
    if (!token) {
      setServerError('Invalid or missing reset token.');
      return;
    }

    try {
      const data = await resetPasswordRequest({ token, password });
      toast.success(data.message || 'Password reset successful.');
      navigate('/login', { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error, 'Unable to reset password.'));
    }
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your DevDesk account"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Alert type="error" message={serverError} />

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-xs font-medium text-light-on-surface">
            New password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            {...register('password')}
          />
          {errors.password && (
            <p className="text-xs text-light-error">{errors.password.message}</p>
          )}
        </div>

        <Button type="submit" loading={isSubmitting} className="w-full rounded-xl">
          {isSubmitting ? 'Resetting password...' : 'Reset password'}
        </Button>
      </form>

      <p className="text-center text-xs text-light-on-surface-variant">
        <Link to="/login" className="font-medium text-light-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
