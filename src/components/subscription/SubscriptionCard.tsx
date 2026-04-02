import Link from 'next/link';
import { type Subscription, getDaysUntilExpiration, getSubscriptionStatusColor, getMonthlyEquivalentCost } from '@/types/subscription';

interface SubscriptionCardProps {
  subscription: Subscription;
  onDelete?: (id: string) => Promise<void>;
  isDeleting?: boolean;
}

export function SubscriptionCard({
  subscription,
  onDelete,
  isDeleting = false,
}: SubscriptionCardProps) {

  const daysUntilExpiry = getDaysUntilExpiration(subscription);
  const monthlyEquivalent = getMonthlyEquivalentCost(subscription.cost, subscription.billingCycle);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: subscription.currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getExpiryDisplay = () => {
    if (!subscription.endDate) {
      return <span className="text-gray-600">No expiration date</span>;
    }

    if (daysUntilExpiry === null) {
      return <span className="text-gray-600">No expiration</span>;
    }

    if (daysUntilExpiry < 0) {
      return <span className="text-red-600 font-medium">Expired {Math.abs(daysUntilExpiry)} days ago</span>;
    }

    if (daysUntilExpiry <= 7) {
      return (
        <span className="text-orange-600 font-medium">
          Expires in {daysUntilExpiry} day{daysUntilExpiry !== 1 ? 's' : ''}
        </span>
      );
    }

    return (
      <span className="text-green-600">
        Expires in {daysUntilExpiry} days
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-4 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">{subscription.name}</h3>
            {subscription.planType && (
              <p className="text-sm text-gray-600 mt-1">{subscription.planType} Plan</p>
            )}
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${getSubscriptionStatusColor(subscription.status)}`}>
            {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-4 space-y-4">
        {/* Cost Section */}
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 text-sm">Cost per cycle:</span>
            <span className="text-xl font-bold text-gray-900">{formatCurrency(subscription.cost)}</span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-gray-600 text-sm">Monthly equivalent:</span>
            <span className="text-sm font-medium text-gray-700">{formatCurrency(monthlyEquivalent)}</span>
          </div>
          <div className="mt-2 text-xs text-gray-600">
            Billing: {subscription.billingCycle.charAt(0).toUpperCase() + subscription.billingCycle.slice(1).replace('-', ' ')}
          </div>
        </div>

        {/* Dates Section */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Started:</span>
            <span className="font-medium text-gray-900">{formatDate(subscription.startDate)}</span>
          </div>
          {subscription.endDate && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Expires:</span>
              <span className="font-medium text-gray-900">{formatDate(subscription.endDate)}</span>
            </div>
          )}
          {subscription.renewalDate && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Renews:</span>
              <span className="font-medium text-gray-900">{formatDate(subscription.renewalDate)}</span>
            </div>
          )}
        </div>

        {/* Expiry Status */}
        <div className="pt-2 border-t border-gray-200">
          {getExpiryDisplay()}
        </div>

        {/* Additional Info */}
        {(subscription.website || subscription.category || subscription.notificationEnabled) && (
          <div className="space-y-2 text-xs text-gray-600">
            {subscription.category && (
              <div className="flex items-center gap-2">
                <span className="text-gray-400">•</span>
                <span className="inline-block bg-gray-100 px-2 py-1 rounded">{subscription.category}</span>
              </div>
            )}
            {subscription.autoRenew && (
              <div className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                <span>Auto-renew enabled</span>
              </div>
            )}
            {subscription.notificationEnabled && (
              <div className="flex items-center gap-2">
                <span className="text-blue-600">🔔</span>
                <span>
                  Notifications {subscription.notificationDaysBefore ? `${subscription.notificationDaysBefore} days before expiry` : 'enabled'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex gap-2">
        <Link
          href={`/subscriptions/${subscription.id}/edit`}
          className="flex-1 inline-flex items-center justify-center rounded bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100 transition"
        >
          Edit
        </Link>
        <button
          onClick={() => onDelete?.(subscription.id)}
          disabled={isDeleting}
          className="flex-1 inline-flex items-center justify-center rounded bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 transition disabled:opacity-50"
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
