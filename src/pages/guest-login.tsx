import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

interface FormErrors {
  guestId?: string;
  apiError?: string;
}

export default function GuestLoginPage() {
  const router = useRouter();
  const { guestLogin, isLoading, error, clearError } = useAuth();
  const [guestId, setGuestId] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const generateGuestId = () => {
    const id = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setGuestId(id);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!guestId.trim()) {
      newErrors.guestId = 'Guest ID is required or generate one';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGuestId(e.target.value);
    if (errors.guestId) {
      setErrors((prev) => ({ ...prev, guestId: undefined }));
    }
    if (error) clearError();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      await guestLogin(guestId);
      router.push('/dashboard');
    } catch {
      // Error is already handled and displayed
    }
  };

  return (
    <>
      <Head>
        <title>Guest Login - Personal Assistant</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 rounded-full mb-4">
                <span className="text-2xl">👤</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Guest Access</h1>
              <p className="text-gray-600">Try Personal Assistant without signing up</p>
            </div>

            {/* Info Box */}
            <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-sm text-orange-800">
                <strong>Note:</strong> Your guest session may be limited. Create an account for full features.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Guest ID Field */}
              <div>
                <label htmlFor="guestId" className="block text-sm font-medium text-gray-700 mb-1">
                  Guest ID
                </label>
                <div className="flex gap-2">
                  <input
                    id="guestId"
                    type="text"
                    value={guestId}
                    onChange={handleChange}
                    disabled={isLoading}
                    className={`flex-1 px-4 py-2 border rounded-lg outline-none transition ${
                      errors.guestId
                        ? 'border-red-500 focus:ring-2 focus:ring-red-500'
                        : 'border-gray-300 focus:ring-2 focus:ring-orange-500'
                    }`}
                    placeholder="guest_1234567890"
                    readOnly
                  />
                </div>
                {errors.guestId && <p className="mt-1 text-sm text-red-600">{errors.guestId}</p>}
              </div>

              {/* Generate Button */}
              <button
                type="button"
                onClick={generateGuestId}
                disabled={isLoading}
                className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
              >
                Generate Guest ID
              </button>

              {/* API Error */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || !guestId}
                className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
              >
                {isLoading ? 'Entering as Guest...' : 'Enter as Guest'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative mt-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Ready to create an account?</span>
              </div>
            </div>

            {/* Footer Links */}
            <div className="mt-6 flex gap-3">
              <Link
                href="/register"
                className="flex-1 px-4 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition font-medium text-sm text-center"
              >
                Sign Up
              </Link>
              <Link
                href="/login"
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium text-sm text-center"
              >
                Sign In
              </Link>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-gray-600 text-sm mt-6">
            Guest sessions expire after 24 hours
          </p>
        </div>
      </div>
    </>
  );
}
