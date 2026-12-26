import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import teamCollab from '../assets/team-collab.png';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import { loginFormSchema } from '../utils/authValidation.js';

export function LoginPage() {
  const { login, verifyLogin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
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
        await verifyLogin({ challengeId, code });
        toast.success('Welcome back!');
        navigate(from, { replace: true });
      } else {
        const challenge = await login(values);
        setChallengeId(challenge.challengeId);
        toast.info('Verification code sent to your email.');
      }
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          challengeId
            ? 'Unable to verify the code. Please try again.'
            : 'Unable to sign in. Please check your credentials.'
        )
      );
    }
  }

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-4 lg:p-8 bg-light-secondary-container/40">
      <div className="w-full max-w-5xl bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <section
          aria-label="DevDesk platform highlights"
          className="lg:col-span-6 bg-light-surface-container-lowest p-6 lg:p-10 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-light-outline-variant"
        >
          <Link to="/" className="inline-flex items-center gap-2 self-start rounded">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-light-primary text-light-on-primary shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="4" width="8" height="7" rx="1.5" fill="currentColor" />
                <rect x="13" y="4" width="8" height="11" rx="1.5" fill="currentColor" fillOpacity="0.7" />
                <rect x="3" y="13" width="8" height="7" rx="1.5" fill="currentColor" fillOpacity="0.7" />
                <rect x="13" y="17" width="8" height="3" rx="1.5" fill="currentColor" />
              </svg>
            </span>
            <span className="text-lg font-semibold text-light-on-surface">DevDesk</span>
          </Link>

          <div className="flex items-center justify-center py-2">
            <img
              src={teamCollab}
              alt="Software engineering team collaborating around a sprint board"
              className="w-full max-w-md h-auto object-contain rounded-xl"
            />
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold text-light-on-surface">
                Manage sprints &amp; issues the fastest way
              </h2>
              <p className="text-xs text-light-on-surface-variant max-w-sm text-pretty">
                Track pull requests, triage critical bugs, and ship releases with your
                engineering team in one workspace.
              </p>
            </div>
            <div className="flex flex-col gap-1.5 shrink-0 pb-1" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-light-primary" />
              <span className="w-2 h-2 rounded-full bg-light-outline-variant" />
              <span className="w-2 h-2 rounded-full bg-light-outline-variant" />
            </div>
          </div>
        </section>

        <section
          aria-label="Sign in form"
          className="lg:col-span-6 p-6 lg:p-12 flex flex-col justify-center gap-6 bg-light-surface-container-lowest"
        >
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold tracking-tight text-light-on-surface leading-tight">
              Hello,
              <br />
              Welcome Back!
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              {challengeId
                ? 'Enter the 6-digit verification code sent to your email.'
                : 'Sign in to continue to your DevDesk workspace.'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
            <Alert message={serverError} />

            {challengeId ? (
              <>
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
                  Use a different account
                </button>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-xs font-medium text-light-on-surface">
                    Email address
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
                  <label htmlFor="password" className="text-xs font-medium text-light-on-surface">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border bg-light-surface-container-low text-light-on-surface placeholder:text-light-on-surface-variant text-sm focus:bg-light-surface-container-lowest focus:outline-none focus:ring-1 transition ${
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
                  {errors.password && (
                    <p className="text-xs text-light-error">{errors.password.message}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-4 h-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    <span className="text-xs text-light-on-surface-variant">Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      toast.info('Contact your workspace admin to reset your password.')
                    }
                    className="text-xs font-medium text-light-primary hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              </>
            )}

            <Button type="submit" loading={isSubmitting} className="w-full rounded-xl">
              {isSubmitting
                ? challengeId
                  ? 'Verifying...'
                  : 'Sending code...'
                : challengeId
                  ? 'Verify code'
                  : 'Sign In'}
            </Button>
          </form>

          <div className="flex items-center gap-2">
            <div className="flex-1 border-t border-light-outline-variant" />
            <span className="text-xs font-semibold text-light-on-surface-variant whitespace-nowrap">
              Or continue with
            </span>
            <div className="flex-1 border-t border-light-outline-variant" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => toast.info('GitHub OAuth coming soon. Use email sign-in.')}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-xs font-medium hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span>GitHub</span>
            </button>

            <button
              type="button"
              onClick={() => toast.info('Google OAuth coming soon. Use email sign-in.')}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-xs font-medium hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
              </svg>
              <span>Google</span>
            </button>
          </div>

          <p className="text-xs text-light-on-surface-variant text-center">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-light-primary hover:underline">
              Sign up
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
