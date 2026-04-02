import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';



function DashboardContent() {
  const router = useRouter();
  const { user, logout, isLoading } = useAuth();

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-8">
              <Link href="/" className="text-2xl font-bold text-gray-900">
                Personal Assistant
              </Link>
              <div className="hidden md:flex gap-6">
                <Link href="/dashboard" className="text-gray-700 hover:text-gray-900 font-medium">
                  Dashboard
                </Link>
                <Link href="/tasks" className="text-gray-700 hover:text-gray-900 font-medium">
                  Tasks
                </Link>
                <Link href="/projects" className="text-gray-700 hover:text-gray-900 font-medium">
                  Projects
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-900">{user.email}</p>
                {user.isPremium && (
                  <span className="inline-block mt-1 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                    ⭐ Premium
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                disabled={isLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100 mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome, {user.email}! 👋</h1>
          <p className="text-lg text-gray-600">
            {user.isPremium
              ? 'You have premium access. Enjoy all features!'
              : 'Upgrade to premium for advanced features.'}
          </p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Tasks Card */}
          <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 p-6 transition">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 text-blue-600 rounded-lg mb-4">
              ✓
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Tasks</h3>
            <p className="text-gray-600 mb-4">Manage your daily tasks and to-do items</p>
            <Link
              href="/tasks"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
            >
              Manage Tasks
            </Link>
          </div>

          {/* Projects Card */}
          <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 p-6 transition">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 text-purple-600 rounded-lg mb-4">
              📊
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Projects</h3>
            <p className="text-gray-600 mb-4">Organize and track your projects</p>
            <Link
              href="/projects"
              className="inline-block px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm font-medium"
            >
              View Projects
            </Link>
          </div>

          {/* Settings Card */}
          <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 p-6 transition">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 text-green-600 rounded-lg mb-4">
              ⚙️
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Settings</h3>
            <p className="text-gray-600 mb-4">Manage your account and preferences</p>
            <Link
              href="/settings"
              className="inline-block px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
            >
              Go to Settings
            </Link>
          </div>
        </div>

        {/* Premium Section */}
        {!user.isPremium && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-8 border border-yellow-200">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Unlock Premium Features</h2>
                <p className="text-gray-600 mb-4">
                  Upgrade your account to access advanced task management, analytics, and more.
                </p>
                <Link
                  href="/premium-login"
                  className="inline-block px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition font-medium"
                >
                  Redeem Premium Code
                </Link>
              </div>
              <span className="text-6xl">⭐</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <>
      <Head>
        <title>Dashboard - Personal Assistant</title>
      </Head>
      <ProtectedRoute>
        <DashboardContent />
      </ProtectedRoute>
    </>
  );
}
