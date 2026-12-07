import { Container, Group } from '@mantine/core'
import Link from 'next/link'
import React from 'react'

import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'
import { getCachedGlobal } from '@/utilities/getGlobals'

import classes from './Component.module.css'

export async function Footer() {
  const footerData = await getCachedGlobal('footer', 1)()

  const navItems = footerData?.navItems || []

  return (
    <footer className={classes.footer}>
      <Container size="xl">
        <Group justify="space-between" gap="xl" py="xl">
          <Link aria-label="Sinkro, početna stranica" href="/">
            <Logo />
          </Link>
          <Group component="nav" gap="lg">
            {navItems.map(({ link }, i) => {
              return <CMSLink key={i} {...link} />
            })}
          </Group>
        </Group>
      </Container>
    </footer>
  )
}
