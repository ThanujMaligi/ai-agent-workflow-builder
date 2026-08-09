'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-900 font-sans">
        <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-md w-full shadow-sm text-center">
          <h2 className="text-lg font-bold text-slate-900 mb-2">Application Error</h2>
          <p className="text-xs text-slate-500 mb-4 font-mono">
            {error.message || 'A global error occurred.'}
          </p>
          <button
            onClick={() => reset()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded transition-colors"
          >
            Reset Application
          </button>
        </div>
      </body>
    </html>
  );
}
