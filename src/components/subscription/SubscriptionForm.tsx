import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  subscriptionFormSchema,
  PLAN_TYPES,
  SUBSCRIPTION_CATEGORIES,
  CURRENCY_CODES,
  BILLING_CYCLES,
  type Subscription,
  type SubscriptionFormData,
} from '@/types/subscription';
import Button from '@/components/Button';

interface SubscriptionFormProps {
  onSubmit: (data: SubscriptionFormData) => Promise<void>;
  isLoading?: boolean;
  initialData?: Partial<Subscription>;
  submitLabel?: string;
}

export function SubscriptionForm({
  onSubmit,
  isLoading = false,
  initialData,
  submitLabel = 'Create Subscription',
}: SubscriptionFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<any>({
    resolver: zodResolver(subscriptionFormSchema as any),
    defaultValues: initialData
      ? {
          name: initialData.name,
          description: initialData.description,
          planType: initialData.planType,
          cost: initialData.cost,
          currency: initialData.currency || 'USD',
          startDate: initialData.startDate?.split('T')[0],
          endDate: initialData.endDate?.split('T')[0],
          billingCycle: initialData.billingCycle || 'monthly',
          autoRenew: initialData.autoRenew ?? true,
          notificationEnabled: initialData.notificationEnabled ?? true,
          notificationDaysBefore: initialData.notificationDaysBefore,
          category: initialData.category,
          website: initialData.website,
          notes: initialData.notes,
        }
      : {
          autoRenew: true,
          notificationEnabled: true,
          notificationDaysBefore: 7,
          currency: 'USD',
          billingCycle: 'monthly',
        },
  });

  const notificationEnabled = watch('notificationEnabled');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Name Field */}
        <div className="sm:col-span-2">
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Subscription Name *
          </label>
          <input
            {...register('name')}
            id="name"
            type="text"
            placeholder="e.g., Netflix, Spotify, Adobe"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{String(errors.name?.message)}</p>
          )}
        </div>

        {/* Description Field */}
        <div className="sm:col-span-2">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            {...register('description')}
            id="description"
            placeholder="Add notes about this subscription..."
            rows={3}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{String(errors.description?.message)}</p>
          )}
        </div>

        {/* Plan Type */}
        <div>
          <label htmlFor="planType" className="block text-sm font-medium text-gray-700">
            Plan Type *
          </label>
          <select
            {...register('planType')}
            id="planType"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Select a plan type</option>
            {PLAN_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.planType && (
            <p className="mt-1 text-sm text-red-600">{String(errors.planType?.message)}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700">
            Category
          </label>
          <select
            {...register('category')}
            id="category"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Select a category</option>
            {SUBSCRIPTION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">{String(errors.category?.message)}</p>
          )}
        </div>

        {/* Cost */}
        <div>
          <label htmlFor="cost" className="block text-sm font-medium text-gray-700">
            Cost *
          </label>
          <div className="relative mt-1">
            <input
              {...register('cost')}
              id="cost"
              type="number"
              step="0.01"
              placeholder="0.00"
              className="block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          {errors.cost && (
            <p className="mt-1 text-sm text-red-600">{String(errors.cost?.message)}</p>
          )}
        </div>

        {/* Currency */}
        <div>
          <label htmlFor="currency" className="block text-sm font-medium text-gray-700">
            Currency *
          </label>
          <select
            {...register('currency')}
            id="currency"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {CURRENCY_CODES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          {errors.currency && (
            <p className="mt-1 text-sm text-red-600">{String(errors.currency?.message)}</p>
          )}
        </div>

        {/* Start Date */}
        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
            Start Date *
          </label>
          <input
            {...register('startDate')}
            id="startDate"
            type="date"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.startDate && (
            <p className="mt-1 text-sm text-red-600">{String(errors.startDate?.message)}</p>
          )}
        </div>

        {/* End Date */}
        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
            End Date
          </label>
          <input
            {...register('endDate')}
            id="endDate"
            type="date"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.endDate && (
            <p className="mt-1 text-sm text-red-600">{String(errors.endDate?.message)}</p>
          )}
        </div>

        {/* Billing Cycle */}
        <div className="sm:col-span-2">
          <label htmlFor="billingCycle" className="block text-sm font-medium text-gray-700">
            Billing Cycle *
          </label>
          <select
            {...register('billingCycle')}
            id="billingCycle"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {BILLING_CYCLES.map((cycle) => (
              <option key={cycle.value} value={cycle.value}>
                {cycle.label}
              </option>
            ))}
          </select>
          {errors.billingCycle && (
            <p className="mt-1 text-sm text-red-600">{String(errors.billingCycle?.message)}</p>
          )}
        </div>

        {/* Website */}
        <div className="sm:col-span-2">
          <label htmlFor="website" className="block text-sm font-medium text-gray-700">
            Website URL
          </label>
          <input
            {...register('website')}
            id="website"
            type="url"
            placeholder="https://example.com"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.website && (
            <p className="mt-1 text-sm text-red-600">{String(errors.website?.message)}</p>
          )}
        </div>
      </div>

      {/* Settings Section */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <h3 className="font-semibold text-gray-900 mb-4">Subscription Settings</h3>

        <div className="space-y-4">
          {/* Auto Renew */}
          <label className="flex items-center">
            <input
              {...register('autoRenew')}
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Auto-renew this subscription</span>
          </label>

          {/* Notification Settings */}
          <label className="flex items-center">
            <input
              {...register('notificationEnabled')}
              type="checkbox"
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Enable expiration reminders</span>
          </label>

          {/* Days Before Notification */}
          {notificationEnabled && (
            <div className="ml-6">
              <label htmlFor="notificationDaysBefore" className="block text-sm font-medium text-gray-700">
                Notify me how many days before expiration?
              </label>
              <input
                {...register('notificationDaysBefore')}
                id="notificationDaysBefore"
                type="number"
                min="0"
                max="365"
                placeholder="7"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {errors.notificationDaysBefore && (
                <p className="mt-1 text-sm text-red-600">{String(errors.notificationDaysBefore?.message)}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
          Additional Notes
        </label>
        <textarea
          {...register('notes')}
          id="notes"
          placeholder="Add any additional notes..."
          rows={3}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {errors.notes && (
          <p className="mt-1 text-sm text-red-600">{String(errors.notes?.message)}</p>
        )}
      </div>

      {/* Submit Button */}
      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={isLoading}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
