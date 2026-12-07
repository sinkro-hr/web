import { Container } from '@mantine/core'
import React from 'react'

import type { Page } from '@/payload-types'

import RichText from '@/components/RichText'

type LowImpactHeroType =
  | {
      children?: React.ReactNode
      richText?: never
    }
  | (Omit<Page['hero'], 'richText'> & {
      children?: never
      richText?: Page['hero']['richText']
    })

export const LowImpactHero: React.FC<LowImpactHeroType> = ({ children, richText }) => {
  return (
    <Container pt="xl" size="xl">
      <div style={{ maxWidth: '48rem' }}>
        {children || (richText && <RichText data={richText} enableGutter={false} />)}
      </div>
    </Container>
  )
}
