import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { expenseFormSchema, EXPENSE_CATEGORIES, PAYMENT_METHODS, type Expense } from '@/types/expense';
import Button from '@/components/Button';

export type ExpenseFormData = {
  title: string;
  description?: string;
  amount: number;
  category: string;
  date: string;
  paymentMethod?: string;
  isRecurring?: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
};

interface ExpenseFormProps {
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  isLoading?: boolean;
  initialData?: Partial<Expense>;
  submitLabel?: string;
}

export function ExpenseForm({
  onSubmit,
  isLoading = false,
  initialData,
  submitLabel = 'Create Expense',
}: ExpenseFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<any>({
    resolver: zodResolver(expenseFormSchema as any),
    defaultValues: initialData
      ? {
          title: initialData.title,
          description: initialData.description,
          amount: initialData.amount,
          category: initialData.category,
          date: initialData.date?.split('T')[0],
          paymentMethod: initialData.paymentMethod,
          isRecurring: initialData.isRecurring ?? false,
          recurringFrequency: initialData.recurringFrequency,
        }
      : {
          isRecurring: false,
        },
  });

  const isRecurring = watch('isRecurring');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Title Field */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Title *
        </label>
        <input
          {...register('title')}
          id="title"
          type="text"
          placeholder="e.g., Coffee at Starbucks"
          className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{String(errors.title?.message)}</p>
        )}
      </div>

      {/* Description Field */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          {...register('description')}
          id="description"
          placeholder="Add any additional details..."
          rows={3}
          className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{String(errors.description?.message)}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Amount Field */}
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
            Amount *
          </label>
          <div className="relative mt-1">
            <span className="absolute left-4 top-2 text-gray-500">$</span>
            <input
              {...register('amount')}
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              className="block w-full rounded-lg border border-gray-300 pl-8 pr-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          {errors.amount && (
            <p className="mt-1 text-sm text-red-600">{String(errors.amount?.message)}</p>
          )}
        </div>

        {/* Category Field */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700">
            Category *
          </label>
          <select
            {...register('category')}
            id="category"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Select a category</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">{String(errors.category?.message)}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Date Field */}
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700">
            Date *
          </label>
          <input
            {...register('date')}
            id="date"
            type="date"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {errors.date && (
            <p className="mt-1 text-sm text-red-600">{String(errors.date?.message)}</p>
          )}
        </div>

        {/* Payment Method Field */}
        <div>
          <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700">
            Payment Method
          </label>
          <select
            {...register('paymentMethod')}
            id="paymentMethod"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Select payment method</option>
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
          {errors.paymentMethod && (
            <p className="mt-1 text-sm text-red-600">{String(errors.paymentMethod?.message)}</p>
          )}
        </div>
      </div>

      {/* Recurring Section */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <label className="flex items-center">
          <input
            {...register('isRecurring')}
            type="checkbox"
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="ml-2 text-sm font-medium text-gray-700">This is a recurring expense</span>
        </label>

        {isRecurring && (
          <div className="mt-4">
            <label htmlFor="recurringFrequency" className="block text-sm font-medium text-gray-700">
              Recurring Frequency *
            </label>
            <select
              {...register('recurringFrequency')}
              id="recurringFrequency"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select frequency</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
            {errors.recurringFrequency && (
              <p className="mt-1 text-sm text-red-600">{String(errors.recurringFrequency?.message)}</p>
            )}
          </div>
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
