import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import teamCollab from '../assets/team-collab.png';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { GoogleAuthButton } from '../components/common/GoogleAuthButton.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import { loginFormSchema } from '../utils/authValidation.js';

export function LoginPage() {
  const { login, verifyLogin, linkGoogleAccount } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const oauthMode = searchParams.get('oauth') || '';
  const oauthMessage = searchParams.get('message') || '';
  const linkEmail = searchParams.get('email') || '';

  const [serverError, setServerError] = useState(
    oauthMode === 'error' ? oauthMessage || 'Google authentication failed.' : ''
  );
  const [showPassword, setShowPassword] = useState(false);
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');
  const [linkPassword, setLinkPassword] = useState('');
  const [linking, setLinking] = useState(false);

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

  async function handleLinkGoogle(event) {
    event.preventDefault();
    setServerError('');
    if (!linkPassword) {
      setServerError('Enter your existing account password to link Google.');
      return;
    }
    setLinking(true);
    try {
      await linkGoogleAccount(linkPassword);
      toast.success('Google account linked successfully!');
      navigate(from, { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error, 'Unable to link Google account.'));
    } finally {
      setLinking(false);
    }
  }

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
              {oauthMode === 'link_required'
                ? `An account already exists for ${linkEmail || 'this email'}. Enter your password to link Google Sign-In.`
                : challengeId
                  ? 'Enter the 6-digit verification code sent to your email.'
                  : 'Sign in to continue to your DevDesk workspace.'}
            </p>
          </div>

          {oauthMode === 'link_required' ? (
            <form onSubmit={handleLinkGoogle} className="flex flex-col gap-4" noValidate>
              <Alert message={serverError} />
              <div className="flex flex-col gap-1.5">
                <label htmlFor="link-password" className="text-xs font-medium text-light-on-surface">
                  Existing account password
                </label>
                <input
                  id="link-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password to confirm linking"
                  value={linkPassword}
                  onChange={(e) => setLinkPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-sm focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
              <Button type="submit" loading={linking} className="w-full rounded-xl">
                {linking ? 'Linking account...' : 'Confirm & Link Google Account'}
              </Button>
              <button
                type="button"
                onClick={() => {
                  setSearchParams({});
                  setLinkPassword('');
                  setServerError('');
                }}
                className="self-start text-xs font-medium text-light-primary hover:underline cursor-pointer"
              >
                Cancel and sign in normally
              </button>
            </form>
          ) : (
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
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-light-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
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
          )}

          <div className="flex items-center gap-2">
            <div className="flex-1 border-t border-light-outline-variant" />
            <span className="text-xs font-semibold text-light-on-surface-variant whitespace-nowrap">
              Or continue with
            </span>
            <div className="flex-1 border-t border-light-outline-variant" />
          </div>

          <GoogleAuthButton label="Continue with Google" className="w-full" />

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
