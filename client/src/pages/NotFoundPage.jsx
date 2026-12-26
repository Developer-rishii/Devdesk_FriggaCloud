import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  const homePath = isAuthenticated ? '/dashboard' : '/';

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center px-6 py-8 text-center bg-light-surface-container-lowest">
      <div className="max-w-xl w-full flex flex-col items-center gap-4">
        <h1 className="oops-wordmark">Oops!</h1>

        <div className="flex flex-col items-center gap-2 pt-1">
          <h2 className="text-lg font-semibold text-light-on-surface uppercase tracking-wider">
            404 - Page Not Found
          </h2>
          <p className="text-sm text-light-on-surface-variant max-w-md text-pretty">
            The page you are looking for might have been removed, had its name
            changed, or is temporarily unavailable.
          </p>
        </div>

        <div className="pt-2">
          <Link
            to={homePath}
            className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-light-primary text-light-on-primary text-sm font-medium uppercase tracking-wider shadow-md hover:bg-light-primary-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            Go To Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
