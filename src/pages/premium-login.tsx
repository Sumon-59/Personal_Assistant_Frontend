import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

interface FormErrors {
  code?: string;
  apiError?: string;
}

interface ValidationResult {
  valid: boolean;
  message: string;
}

export default function PremiumLoginPage() {
  const router = useRouter();
  const { validatePremiumCode, redeemPremiumCode, isLoading, error, clearError } = useAuth();
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setCode(value);
    if (errors.code) {
      setErrors((prev) => ({ ...prev, code: undefined }));
    }
    if (validationResult) {
      setValidationResult(null);
    }
    if (error) clearError();
  };

  const handleValidate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!code.trim()) {
      setErrors({ code: 'Premium code is required' });
      return;
    }

    setIsValidating(true);

    try {
      const result = await validatePremiumCode(code);
      setValidationResult(result);

      if (result.valid) {
        // Automatically redeem if valid
        await redeemPremiumCode(code);
        router.push('/dashboard');
      }
    } catch {
      setValidationResult({ valid: false, message: 'Invalid premium code' });
    } finally {
      setIsValidating(false);
    }
  };

  const handleRedeem = async () => {
    if (!validationResult?.valid) {
      return;
    }

    try {
      await redeemPremiumCode(code);
      router.push('/dashboard');
    } catch {
      // Error is already handled and displayed
    }
  };

  return (
    <>
      <Head>
        <title>Premium Login - Personal Assistant</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-purple-50 to-pink-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mb-4">
                <span className="text-2xl">⭐</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Premium Access</h1>
              <p className="text-gray-600">Redeem your premium code</p>
            </div>

            {/* Info Box */}
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Premium:</strong> Unlock advanced features with your exclusive code
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleValidate} className="space-y-4">
              {/* Code Field */}
              <div>
                <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
                  Premium Code
                </label>
                <input
                  id="code"
                  type="text"
                  value={code}
                  onChange={handleCodeChange}
                  disabled={isLoading || isValidating}
                  className={`w-full px-4 py-2 border rounded-lg outline-none transition font-mono text-center ${
                    errors.code
                      ? 'border-red-500 focus:ring-2 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-2 focus:ring-purple-500'
                  }`}
                  placeholder="PREMIUM-CODE-XXXX"
                />
                {errors.code && <p className="mt-1 text-sm text-red-600">{errors.code}</p>}
              </div>

              {/* Validation Result */}
              {validationResult && (
                <div
                  className={`p-3 border rounded-lg text-sm ${
                    validationResult.valid
                      ? 'bg-green-50 border-green-200 text-green-700'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {validationResult.message}
                </div>
              )}

              {/* API Error */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
                  {error}
                </div>
              )}

              {/* Action Buttons */}
              {!validationResult?.valid ? (
                <button
                  type="submit"
                  disabled={isLoading || isValidating || !code}
                  className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
                >
                  {isValidating ? 'Validating...' : 'Validate Code'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRedeem}
                  disabled={isLoading}
                  className="w-full px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
                >
                  {isLoading ? 'Redeeming...' : 'Redeem Premium Code'}
                </button>
              )}
            </form>

            {/* Divider */}
            <div className="relative mt-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Need help?</span>
              </div>
            </div>

            {/* Footer Links */}
            <div className="mt-6 flex gap-3 flex-col">
              <Link
                href="/login"
                className="px-4 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition font-medium text-sm text-center"
              >
                Back to Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium text-sm text-center"
              >
                Create Account Instead
              </Link>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-gray-600 text-sm mt-6">
            Contact support if you have issues with your code
          </p>
        </div>
      </div>
    </>
  );
}
