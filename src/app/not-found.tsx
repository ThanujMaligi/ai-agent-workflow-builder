import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-900">
      <div className="bg-white border border-slate-200 rounded-lg p-6 max-w-md w-full shadow-sm text-center">
        <h2 className="text-lg font-bold text-slate-900 mb-2">404 - Page Not Found</h2>
        <p className="text-xs text-slate-500 mb-4">
          The requested page or route could not be found.
        </p>
        <Link
          href="/"
          className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
