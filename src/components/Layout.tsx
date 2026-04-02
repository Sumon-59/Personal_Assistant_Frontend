import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { ToastContainer } from '@/components/ToastContainer';

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export default function Layout({ children, title }: LayoutProps) {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors">
      {/* Toast Container */}
      <ToastContainer />

      {/* Navbar */}
      <Navbar />

      <div className="flex flex-col md:flex-row md:min-h-[calc(100vh-64px)]">
        {/* Sidebar */}
        {isAuthenticated && <Sidebar />}

        {/* Main Content */}
        <main className={`flex-1 ${isAuthenticated ? 'pb-20 md:pb-0' : ''}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {title && (
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">{title}</h1>
            )}
            {children}
          </div>

          {/* Footer */}
          <footer className="border-t border-gray-200 dark:border-gray-700 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-gray-600 dark:text-gray-400">
              <p>&copy; 2024 Personal Assistant. All rights reserved.</p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
