import React from 'react'

/**
 * Responsive container component
 * Provides consistent responsive padding and max-width
 */
export const ResponsiveContainer: React.FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className = '' }) => {
  return (
    <div
      className={`
        w-full
        px-4 sm:px-6 lg:px-8
        max-w-7xl mx-auto
        ${className}
      `}
    >
      {children}
    </div>
  )
}

/**
 * Responsive grid component
 * Automatically adjusts columns based on screen size
 */
export const ResponsiveGrid: React.FC<{
  children: React.ReactNode
  cols?: {
    default?: number
    sm?: number
    md?: number
    lg?: number
    xl?: number
  }
  gap?: number
  className?: string
}> = ({
  children,
  cols = { default: 1, sm: 1, md: 2, lg: 3, xl: 4 },
  gap = 4,
  className = '',
}) => {
  const colClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
  }

  const gapClasses = {
    2: 'gap-2',
    4: 'gap-4',
    6: 'gap-6',
    8: 'gap-8',
  }

  return (
    <div
      className={`
        grid
        ${colClasses[cols.default as keyof typeof colClasses] || 'grid-cols-1'}
        sm:${colClasses[cols.sm as keyof typeof colClasses] || 'grid-cols-1'}
        md:${colClasses[cols.md as keyof typeof colClasses] || 'grid-cols-2'}
        lg:${colClasses[cols.lg as keyof typeof colClasses] || 'grid-cols-3'}
        xl:${colClasses[cols.xl as keyof typeof colClasses] || 'grid-cols-4'}
        ${gapClasses[gap as keyof typeof gapClasses] || 'gap-4'}
        ${className}
      `}
    >
      {children}
    </div>
  )
}

/**
 * Responsive stack component
 * Stacks on mobile, side-by-side on larger screens
 */
export const ResponsiveStack: React.FC<{
  children: React.ReactNode
  direction?: 'row' | 'col'
  gap?: number
  className?: string
}> = ({ children, direction = 'col', gap = 4, className = '' }) => {
  const gapClasses = {
    2: 'gap-2',
    4: 'gap-4',
    6: 'gap-6',
    8: 'gap-8',
  }

  return (
    <div
      className={`
        flex
        flex-${direction}
        sm:flex-row
        ${gapClasses[gap as keyof typeof gapClasses] || 'gap-4'}
        ${className}
      `}
    >
      {children}
    </div>
  )
}

/**
 * Mobile-only component
 * Only renders on mobile screens
 */
export const MobileOnly: React.FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className = '' }) => {
  return (
    <div className={`md:hidden ${className}`}>
      {children}
    </div>
  )
}

/**
 * Desktop-only component
 * Only renders on desktop screens
 */
export const DesktopOnly: React.FC<{
  children: React.ReactNode
  className?: string
}> = ({ children, className = '' }) => {
  return (
    <div className={`hidden md:block ${className}`}>
      {children}
    </div>
  )
}

/**
 * Responsive text component
 * Adjusts font size based on screen size
 */
export const ResponsiveText: React.FC<{
  children: React.ReactNode
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  size?: 'sm' | 'base' | 'lg' | 'xl' | '2xl'
  className?: string
}> = ({ children, as: Component = 'p', size = 'base', className = '' }) => {
  const sizeClasses = {
    sm: 'text-sm sm:text-base',
    base: 'text-base sm:text-lg',
    lg: 'text-lg sm:text-xl',
    xl: 'text-xl sm:text-2xl',
    '2xl': 'text-2xl sm:text-3xl',
  }

  return (
    <Component className={`${sizeClasses[size]} ${className}`}>
      {children}
    </Component>
  )
}
