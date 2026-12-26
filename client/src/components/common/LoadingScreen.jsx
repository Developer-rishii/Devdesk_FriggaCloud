import React from 'react';
export function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-600">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-indigo-600 border-t-transparent" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
