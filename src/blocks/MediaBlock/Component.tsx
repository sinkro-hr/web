import { Container } from '@mantine/core'
import clsx from 'clsx'
import type { StaticImageData } from 'next/image'
import React from 'react'

import type { MediaBlock as MediaBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

import classes from './Component.module.css'

type Props = MediaBlockProps & {
  breakout?: boolean
  captionClassName?: string
  className?: string
  enableGutter?: boolean
  imgClassName?: string
  staticImage?: StaticImageData
  disableInnerContainer?: boolean
}

export const MediaBlock: React.FC<Props> = (props) => {
  const {
    captionClassName,
    className,
    enableGutter = true,
    imgClassName,
    media,
    staticImage,
  } = props

  let caption
  if (media && typeof media === 'object') caption = media.caption

  const content = (
    <figure className={clsx(classes.figure, className)}>
      {(media || staticImage) && (
        <Media
          imgClassName={clsx(classes.image, imgClassName)}
          resource={media}
          src={staticImage}
        />
      )}
      {caption && (
        <figcaption className={clsx(classes.caption, captionClassName)}>
          <RichText data={caption} enableGutter={false} />
        </figcaption>
      )}
    </figure>
  )

  return enableGutter ? <Container size="xl">{content}</Container> : content
}
