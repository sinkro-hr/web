import { Container, Group } from '@mantine/core'
import Link from 'next/link'
import React from 'react'

import { Logo } from '@/components/Logo/Logo'
import { getCachedGlobal } from '@/utilities/getGlobals'

import classes from './Component.module.css'
import { HeaderNav } from './Nav'

export async function Header() {
  const headerData = await getCachedGlobal('header', 1)()

  return (
    <header className={classes.header}>
      <Container size="xl">
        <Group justify="space-between" py="lg" wrap="nowrap">
          <Link aria-label="Sinkro, početna stranica" href="/">
            <Logo loading="eager" priority="high" />
          </Link>
          <HeaderNav data={headerData} />
        </Group>
      </Container>
    </header>
  )
}
