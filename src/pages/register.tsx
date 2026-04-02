import Head from 'next/head';
import Link from 'next/link';
import { RegisterForm } from '@/components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <>
      <Head>
        <title>Create Account - Personal Assistant</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
              <p className="text-gray-600">Join Personal Assistant today</p>
            </div>

            {/* Form */}
            <RegisterForm />

            {/* Divider */}
            <div className="relative mt-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or login as</span>
              </div>
            </div>

            {/* Alternative Login Options */}
            <div className="mt-6 flex gap-3">
              <Link
                href="/guest-login"
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium text-sm text-center"
              >
                Guest
              </Link>
              <Link
                href="/premium-login"
                className="flex-1 px-4 py-2 border border-green-300 text-green-700 rounded-lg hover:bg-green-50 transition font-medium text-sm text-center"
              >
                Premium Code
              </Link>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-gray-600 text-sm mt-6">
            Your account is secured with encrypted passwords
          </p>
        </div>
      </div>
    </>
  );
}
