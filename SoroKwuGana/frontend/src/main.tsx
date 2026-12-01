import { StrictMode, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './user/context/ThemeContext';
import SplashScreen from './components/SplashScreen';
import App from './App.tsx';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 60_000 },
  },
});

function Root() {
  const [loading, setLoading] = useState(true);
  const [slowNetwork, setSlowNetwork] = useState(false);

  useEffect(() => {
    // Minimum splash duration — feel snappy but not instant
    const minTimer = setTimeout(() => setLoading(false), 1200);

    // If still loading after 3s, show "slow network" message
    const slowTimer = setTimeout(() => setSlowNetwork(true), 3000);

    // Hide splash as soon as DOM is interactive
    const onReady = () => {
      clearTimeout(minTimer);
      // Still honour a minimum 800ms so the logo doesn't flash
      setTimeout(() => setLoading(false), 800);
    };

    if (document.readyState === 'complete') {
      onReady();
    } else {
      window.addEventListener('load', onReady, { once: true });
    }

    return () => {
      clearTimeout(minTimer);
      clearTimeout(slowTimer);
      window.removeEventListener('load', onReady);
    };
  }, []);

  if (loading) {
    return (
      <SplashScreen
        message={slowNetwork ? 'Slow connection detected — please wait…' : undefined}
      />
    );
  }

  return (
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>
  );
}

createRoot(document.getElementById('root')!).render(<Root />);
