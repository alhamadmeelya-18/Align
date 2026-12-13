import { createRoot } from 'react-dom/client';

import { ErrorBoundary } from '@/components/error-boundary';

import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('ALIGN app root is missing from index.html.');
}

const root = createRoot(rootElement, {
  // Keeps caught errors off reportError(), which would raise the dev overlay.
  onCaughtError: (error, errorInfo) => {
    console.error(error, errorInfo.componentStack);
  },
});

function StartupFailure({ missingSupabaseConfig }: { missingSupabaseConfig: boolean }) {
  const message = missingSupabaseConfig
    ? 'This deployment is missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. Add both to the matching Vercel environment and redeploy.'
    : 'The storefront could not start. Check the browser console and deployment logs for the startup error.';

  return (
    <main className="page-wrap collection-page" role="alert">
      <section className="collection-intro">
        <p className="eyebrow">ALIGN STOREFRONT</p>
        <h1 className="editorial">The store is temporarily unavailable.</h1>
        <p>{message}</p>
      </section>
    </main>
  );
}

// Vite injects these at build time, so check before importing modules that initialize Supabase.
const missingSupabaseConfig =
  !import.meta.env.VITE_SUPABASE_URL ||
  !import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (missingSupabaseConfig) {
  console.error('ALIGN startup blocked: required Supabase Vite environment variables are missing.');
  root.render(<StartupFailure missingSupabaseConfig />);
} else {
  void import('./App')
    .then(({ default: App }) => {
      root.render(
        <ErrorBoundary>
          <App />
        </ErrorBoundary>,
      );
    })
    .catch((error: unknown) => {
      console.error('ALIGN failed to initialize:', error);
      root.render(<StartupFailure missingSupabaseConfig={false} />);
    });
}
