'use client'

// Client component: Mantine's polymorphic `component={Link}` passes a function prop, which can't
// cross the server/client boundary.
import { Anchor, Button, type ButtonProps } from '@mantine/core'
import Link from 'next/link'
import React from 'react'

import type { Page, Post } from '@/payload-types'

type CMSLinkType = {
  /** `inline` and `link` render a text link; `default` and `outline` render a Mantine Button. */
  appearance?: 'inline' | 'link' | 'default' | 'outline' | null
  children?: React.ReactNode
  className?: string
  label?: string | null
  newTab?: boolean | null
  reference?: {
    relationTo: 'pages' | 'posts'
    value: Page | Post | string | number
  } | null
  size?: ButtonProps['size'] | null
  type?: 'custom' | 'reference' | null
  url?: string | null
}

export const CMSLink: React.FC<CMSLinkType> = (props) => {
  const { type, appearance = 'inline', children, className, label, newTab, reference, size, url } =
    props

  const href =
    type === 'reference' && typeof reference?.value === 'object' && reference.value.slug
      ? `${reference?.relationTo !== 'pages' ? `/${reference?.relationTo}` : ''}/${
          reference.value.slug
        }`
      : url

  if (!href) return null

  const newTabProps = newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {}
  const content = (
    <>
      {label && label}
      {children && children}
    </>
  )

  if (appearance === 'inline' || appearance === 'link') {
    return (
      <Anchor className={className} component={Link} href={href} {...newTabProps}>
        {content}
      </Anchor>
    )
  }

  return (
    <Button
      className={className}
      component={Link}
      href={href}
      size={size ?? undefined}
      variant={appearance === 'outline' ? 'outline' : 'filled'}
      {...newTabProps}
    >
      {content}
    </Button>
  )
}
