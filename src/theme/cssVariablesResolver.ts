import type { CSSVariablesResolver } from '@mantine/core'

import { colorTokens, radiusTokens, shadowTokens, spacingTokens, typeGroups } from './tokens'

/**
 * Exposes every design system token as a CSS variable, for our own (server) components:
 *
 *   --sinkro-color-<token>     e.g. --sinkro-color-blue-strong
 *   --sinkro-space-1 … 9, --sinkro-radius-<token>, --sinkro-shadow-1/2, --sinkro-focus-ring
 *   --sinkro-type-<style>-size / -line-height / -weight / -letter-spacing / -family
 *
 * Mantine renders these on :root during server rendering. Dark values are emitted for the dark
 * scheme but are unused while the site forces the light scheme.
 */
const families: Record<string, string> = {
  display: 'var(--mantine-font-family-headings)',
  sans: 'var(--mantine-font-family)',
  mono: 'var(--mantine-font-family-monospace)',
}

const typeVariables = () => {
  const vars: Record<string, string> = {}
  for (const group of typeGroups) {
    for (const s of group.styles) {
      const p = `--sinkro-type-${s.name}`
      vars[`${p}-family`] = families[group.family] ?? families.sans
      vars[`${p}-size`] = s.fontSize
      vars[`${p}-line-height`] = s.lineHeight
      vars[`${p}-weight`] = String(s.fontWeight)
      vars[`${p}-letter-spacing`] = s.letterSpacing ?? 'normal'
    }
  }
  return vars
}

const shadowName = (name: string) => (name === 'focus-ring' ? '--sinkro-focus-ring' : `--sinkro-${name}`)

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {
    ...Object.fromEntries(spacingTokens.map((t) => [`--sinkro-${t.name}`, t.value])),
    ...Object.fromEntries(radiusTokens.map((t) => [`--sinkro-${t.name}`, t.value])),
    ...typeVariables(),
  },
  light: {
    ...Object.fromEntries(colorTokens.map((t) => [`--sinkro-color-${t.name}`, t.light])),
    ...Object.fromEntries(shadowTokens.map((t) => [shadowName(t.name), t.light])),
  },
  dark: {
    ...Object.fromEntries(colorTokens.map((t) => [`--sinkro-color-${t.name}`, t.dark])),
    ...Object.fromEntries(shadowTokens.map((t) => [shadowName(t.name), t.dark])),
  },
})
