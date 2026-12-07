import { Container, Grid, GridCol } from '@mantine/core'
import React from 'react'

import type { ContentBlock as ContentBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import RichText from '@/components/RichText'

/** Column width in a 12-column grid: full width on mobile, the chosen width from md up. */
const spanBySize = {
  full: 12,
  half: 6,
  oneThird: 4,
  twoThirds: 8,
} as const

export const ContentBlock: React.FC<ContentBlockProps> = (props) => {
  const { columns } = props

  return (
    <Container size="xl">
      <Grid gap="xl">
        {columns &&
          columns.length > 0 &&
          columns.map((col, index) => {
            const { enableLink, link, richText, size } = col

            return (
              <GridCol key={index} span={{ base: 12, md: spanBySize[size ?? 'full'] }}>
                {richText && <RichText data={richText} enableGutter={false} />}

                {enableLink && <CMSLink {...link} />}
              </GridCol>
            )
          })}
      </Grid>
    </Container>
  )
}
