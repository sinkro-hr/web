import { Container, Group } from '@mantine/core'
import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

import classes from './index.module.css'

export const HighImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => {
  return (
    <div className={classes.hero}>
      {media && typeof media === 'object' && (
        <Media fill imgClassName={classes.image} priority resource={media} />
      )}
      <Container className={classes.content} size="xl">
        <div className={classes.text}>
          {richText && <RichText data={richText} enableGutter={false} />}
          {Array.isArray(links) && links.length > 0 && (
            <Group component="ul" className={classes.links} gap="md" mt="lg">
              {links.map(({ link }, i) => {
                return (
                  <li key={i}>
                    <CMSLink {...link} />
                  </li>
                )
              })}
            </Group>
          )}
        </div>
      </Container>
    </div>
  )
}
