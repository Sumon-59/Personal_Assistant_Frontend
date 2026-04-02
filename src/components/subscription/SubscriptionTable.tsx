import Link from 'next/link';
import { type Subscription, getDaysUntilExpiration, getSubscriptionStatusColor } from '@/types/subscription';

interface SubscriptionTableProps {
  subscriptions: Subscription[];
  isLoading?: boolean;
  onDelete?: (id: string) => Promise<void>;
  isDeleting?: string | null;
}

export function SubscriptionTable({
  subscriptions,
  isLoading = false,
  onDelete,
  isDeleting = null,
}: SubscriptionTableProps) {
  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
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

  const getExpiryStatus = (subscription: Subscription) => {
    if (!subscription.endDate) {
      return { text: 'No expiry', color: 'text-gray-600' };
    }

    const daysUntilExpiry = getDaysUntilExpiration(subscription);
    if (daysUntilExpiry === null) {
      return { text: 'No expiry', color: 'text-gray-600' };
    }

    if (daysUntilExpiry < 0) {
      return { text: `Expired ${Math.abs(daysUntilExpiry)}d ago`, color: 'text-red-600' };
    }

    if (daysUntilExpiry <= 7) {
      return { text: `Expires in ${daysUntilExpiry}d`, color: 'text-orange-600 font-medium' };
    }

    return { text: `Expires in ${daysUntilExpiry}d`, color: 'text-green-600' };
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 7h6m0 10v-3m-3 3v.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
        <p className="mt-4 text-gray-600 font-medium">No subscriptions</p>
        <p className="text-sm text-gray-500">Start tracking your subscriptions</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-gray-200 rounded-lg">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-3 text-left">
              <span className="font-semibold text-gray-700">Name</span>
            </th>
            <th className="px-6 py-3 text-left">
              <span className="font-semibold text-gray-700">Plan</span>
            </th>
            <th className="px-6 py-3 text-right">
              <span className="font-semibold text-gray-700">Cost</span>
            </th>
            <th className="px-6 py-3 text-left">
              <span className="font-semibold text-gray-700">Start Date</span>
            </th>
            <th className="px-6 py-3 text-left">
              <span className="font-semibold text-gray-700">Expiry</span>
            </th>
            <th className="px-6 py-3 text-left">
              <span className="font-semibold text-gray-700">Status</span>
            </th>
            <th className="px-6 py-3 text-center">
              <span className="font-semibold text-gray-700">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((subscription) => {
            const expiryStatus = getExpiryStatus(subscription);

            return (
              <tr
                key={subscription.id}
                className="border-b border-gray-200 hover:bg-gray-50 transition"
              >
                <td className="px-6 py-4">
                  <div className="font-semibold text-gray-900">{subscription.name}</div>
                  {subscription.category && (
                    <div className="text-xs text-gray-600 mt-1">{subscription.category}</div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                    {subscription.planType}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="font-semibold text-gray-900">
                    {formatCurrency(subscription.cost, subscription.currency)}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    Per {subscription.billingCycle}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {formatDate(subscription.startDate)}
                </td>
                <td className="px-6 py-4">
                  {subscription.endDate ? (
                    <div>
                      <div className="text-sm text-gray-600">{formatDate(subscription.endDate)}</div>
                      <div className={`text-xs font-medium mt-1 ${expiryStatus.color}`}>
                        {expiryStatus.text}
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-600">Recurring</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getSubscriptionStatusColor(subscription.status)}`}
                  >
                    {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <Link
                      href={`/subscriptions/${subscription.id}/edit`}
                      className="inline-flex items-center rounded bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 transition"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => onDelete?.(subscription.id)}
                      disabled={isDeleting === subscription.id}
                      className="inline-flex items-center rounded bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100 transition disabled:opacity-50"
                    >
                      {isDeleting === subscription.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
