import { Alert } from '@mantine/core'
import React from 'react'

import type { BannerBlock as BannerBlockProps } from '@/payload-types'

import RichText from '@/components/RichText'

type Props = {
  className?: string
} & BannerBlockProps

const colorByStyle = {
  info: 'sinkro',
  error: 'red',
  success: 'green',
  warning: 'yellow',
} as const

export const BannerBlock: React.FC<Props> = ({ className, content, style }) => {
  return (
    <Alert className={className} color={colorByStyle[style ?? 'info']} variant="light">
      <RichText data={content} enableGutter={false} enableProse={false} />
    </Alert>
  )
}
