import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import { registerFormSchema } from '../utils/authValidation.js';

export function RegisterPage() {
  const { register: registerAccount, verifyRegistration } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');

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
      if (challengeId) {
        if (!/^\d{6}$/.test(code)) {
          setServerError('Enter the 6-digit verification code.');
          return;
        }
        await verifyRegistration({ challengeId, code });
        toast.success('Account created! Welcome to DevDesk.');
        navigate('/dashboard', { replace: true });
      } else {
        const challenge = await registerAccount(values);
        setChallengeId(challenge.challengeId);
        toast.info('Verification code sent to your email.');
      }
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          challengeId
            ? 'Unable to verify email code. Please try again.'
            : 'Unable to create account. Please try again.'
        )
      );
    }
  }

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-4 lg:p-8 bg-light-secondary-container/40">
      <div className="w-full max-w-5xl bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-lg overflow-hidden p-2 grid grid-cols-1 lg:grid-cols-12 gap-2">
        <section
          aria-label="Onboarding steps"
          className="lg:col-span-6 signup-gradient-panel rounded-xl p-6 lg:p-10 flex flex-col justify-between gap-8 text-light-on-primary"
        >
          <Link to="/" className="inline-flex items-center gap-2 self-start rounded">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-light-on-primary/15 text-light-on-primary shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="4" width="8" height="7" rx="1.5" fill="currentColor" />
                <rect x="13" y="4" width="8" height="11" rx="1.5" fill="currentColor" fillOpacity="0.7" />
                <rect x="3" y="13" width="8" height="7" rx="1.5" fill="currentColor" fillOpacity="0.7" />
                <rect x="13" y="17" width="8" height="3" rx="1.5" fill="currentColor" />
              </svg>
            </span>
            <span className="text-lg font-semibold text-light-on-primary">DevDesk</span>
          </Link>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col items-start gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-primary-container/60 border border-light-on-primary/25 text-light-on-primary text-xs font-semibold">
                Join DevDesk Engineering
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-light-on-primary text-balance">
                Start your Journey
              </h2>
              <p className="text-sm text-light-on-primary/90 max-w-sm text-pretty">
                Follow these simple steps to set up your team workspace.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 items-stretch">
              <div className="h-full rounded-xl bg-light-surface-container-lowest text-light-on-surface p-4 flex flex-col justify-between gap-4 shadow-sm">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary text-xs font-semibold tabular-nums">
                  1
                </span>
                <span className="text-xs font-medium text-light-on-surface leading-snug">
                  Register your account
                </span>
              </div>

              <div className="h-full rounded-xl bg-light-on-secondary-container/40 border border-light-on-primary/25 text-light-on-primary p-4 flex flex-col justify-between gap-4">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary text-xs font-semibold tabular-nums">
                  2
                </span>
                <span className="text-xs font-medium text-light-on-primary leading-snug">
                  Set up your workspace
                </span>
              </div>

              <div className="h-full rounded-xl bg-light-on-secondary-container/40 border border-light-on-primary/25 text-light-on-primary p-4 flex flex-col justify-between gap-4">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary text-xs font-semibold tabular-nums">
                  3
                </span>
                <span className="text-xs font-medium text-light-on-primary leading-snug">
                  Track sprints &amp; bugs
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Sign up form"
          className="lg:col-span-6 p-6 lg:p-10 flex flex-col justify-center gap-4 bg-light-surface-container-lowest"
        >
          <div className="text-center pb-1">
            <h1 className="text-2xl font-semibold text-light-on-surface">
              {challengeId ? 'Verify Email' : 'Join Us'}
            </h1>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
            <Alert message={serverError} />

            {challengeId ? (
              <>
                <p className="text-xs text-light-on-surface-variant">
                  Enter the 6-digit code sent to your email to verify the account.
                </p>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="code" className="text-xs font-medium text-light-on-surface">
                    Email verification code
                  </label>
                  <input
                    id="code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="123456"
                    value={code}
                    maxLength={6}
                    onChange={(event) =>
                      setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low text-light-on-surface placeholder:text-light-on-surface-variant text-sm focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setChallengeId('');
                    setCode('');
                    setServerError('');
                  }}
                  className="self-start text-xs font-medium text-light-primary hover:underline cursor-pointer"
                >
                  Change registration details
                </button>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-xs font-medium text-light-on-surface">
                    Work Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@devdesk.dev"
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-light-surface-container-low text-light-on-surface placeholder:text-light-on-surface-variant text-sm focus:bg-light-surface-container-lowest focus:outline-none focus:ring-1 transition ${
                      errors.email
                        ? 'border-light-error focus:border-light-error focus:ring-light-error'
                        : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
                    }`}
                    {...register('email')}
                  />
                  {errors.email && (
                    <p className="text-xs text-light-error">{errors.email.message}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="name" className="text-xs font-medium text-light-on-surface">
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Rushikesh Sawarkar"
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-light-surface-container-low text-light-on-surface placeholder:text-light-on-surface-variant text-sm focus:bg-light-surface-container-lowest focus:outline-none focus:ring-1 transition ${
                      errors.name
                        ? 'border-light-error focus:border-light-error focus:ring-light-error'
                        : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
                    }`}
                    {...register('name')}
                  />
                  {errors.name && (
                    <p className="text-xs text-light-error">{errors.name.message}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="password" className="text-xs font-medium text-light-on-surface">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Create a strong password"
                      className={`w-full pl-3.5 pr-12 py-2.5 rounded-xl border bg-light-surface-container-low text-light-on-surface placeholder:text-light-on-surface-variant text-sm focus:bg-light-surface-container-lowest focus:outline-none focus:ring-1 transition ${
                        errors.password
                          ? 'border-light-error focus:border-light-error focus:ring-light-error'
                          : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
                      }`}
                      {...register('password')}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 inline-flex items-center justify-center text-xs font-medium text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {errors.password ? (
                    <p className="text-xs text-light-error">{errors.password.message}</p>
                  ) : (
                    <p className="text-xs text-light-on-surface-variant">
                      At least 6 characters.
                    </p>
                  )}
                </div>
              </>
            )}

            <Button type="submit" loading={isSubmitting} className="w-full rounded-xl">
              {isSubmitting
                ? challengeId
                  ? 'Verifying...'
                  : 'Sending code...'
                : challengeId
                  ? 'Verify email'
                  : 'Continue'}
            </Button>
          </form>

          <p className="text-xs text-light-on-surface-variant text-center">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-light-primary hover:underline">
              Sign in
            </Link>
          </p>

          <div className="flex items-center gap-2">
            <div className="flex-1 border-t border-light-outline-variant" />
            <span className="text-xs font-semibold text-light-on-surface-variant whitespace-nowrap">
              Or
            </span>
            <div className="flex-1 border-t border-light-outline-variant" />
          </div>

          <button
            type="button"
            onClick={() => toast.info('Google OAuth coming soon. Use email sign-up.')}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-xs font-medium hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
            </svg>
            <span>Sign up with Google</span>
          </button>

          <p className="text-[11px] text-light-on-surface-variant text-center text-pretty">
            By signing up you agree to the DevDesk{' '}
            <span className="text-light-primary">Privacy Policy</span> and{' '}
            <span className="text-light-primary">Terms of Service</span>.
          </p>
        </section>
      </div>
    </main>
  );
}
