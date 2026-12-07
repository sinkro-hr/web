import { Container, Group } from '@mantine/core'
import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

import classes from './index.module.css'

export const MediumImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => {
  return (
    <Container className={classes.hero} size="xl">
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

      {media && typeof media === 'object' && (
        <div className={classes.media}>
          <Media imgClassName={classes.image} priority resource={media} />
          {media?.caption && (
            <div className={classes.caption}>
              <RichText data={media.caption} enableGutter={false} />
            </div>
          )}
        </div>
      )}
    </Container>
  )
}
