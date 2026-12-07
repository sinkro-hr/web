import { Container, Group, Paper, Stack } from '@mantine/core'
import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import RichText from '@/components/RichText'

export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  return (
    <Container size="xl">
      <Paper bg="var(--sinkro-color-surface-100)" p="lg" withBorder>
        <Group align="center" gap="xl" justify="space-between">
          <div style={{ maxWidth: '48rem' }}>
            {richText && <RichText data={richText} enableGutter={false} />}
          </div>
          <Stack gap="md">
            {(links || []).map(({ link }, i) => {
              return <CMSLink key={i} size="lg" {...link} />
            })}
          </Stack>
        </Group>
      </Paper>
    </Container>
  )
}
