'use client'

import { MantineProvider } from '@mantine/core'
import React from 'react'

import { cssVariablesResolver } from '@/theme/cssVariablesResolver'
import { theme } from '@/theme/theme'

// Client component: the theme and resolver contain functions, which can't be passed from the
// server layout as props.
export const Providers: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <MantineProvider
      cssVariablesResolver={cssVariablesResolver}
      forceColorScheme="light"
      theme={theme}
    >
      {children}
    </MantineProvider>
  )
}
