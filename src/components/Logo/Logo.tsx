import React from 'react'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

/** The Sinkro primary logo (blue mark, black wordmark), from the design system's Logos group. */
export const Logo = (props: Props) => {
  const { className, loading = 'lazy', priority = 'low' } = props

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      alt="Sinkro"
      className={className}
      decoding="async"
      fetchPriority={priority}
      height={30}
      loading={loading}
      src="/brand/sinkro-logo.svg"
      style={{ display: 'block', height: 30, width: 'auto' }}
      width={159}
    />
  )
}
