import { Container, Stack, Text, Title } from '@mantine/core'
import React from 'react'

import { CMSLink } from '@/components/Link'

export default function NotFound() {
  return (
    <Container py="xl" size="xl">
      <Stack align="flex-start" gap="md" py="xl">
        <Title order={1}>404</Title>
        <Text>Stranica nije pronađena.</Text>
        <CMSLink appearance="default" label="Na početnu stranicu" url="/" />
      </Stack>
    </Container>
  )
}
