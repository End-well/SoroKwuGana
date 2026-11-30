import { Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '../../context/ThemeContext';
import Navbar from './Navbar';
import Footer from './Footer';
import AdvertMessageWidget from '../ui/AdvertMessageWidget';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 * 5, retry: 1 } },
});

export default function Layout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950">
          <Navbar />
          <main className="flex-1">
            <Outlet />
          </main>
          <Footer />
          <AdvertMessageWidget />
        </div>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
