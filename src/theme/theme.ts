import { createTheme, type MantineColorsTuple } from '@mantine/core'

import { color, shadow, space, typeStyle } from './tokens'

/**
 * Mantine theme built from the Sinkro design system's foundations: colours, fonts, type scale,
 * spacing and shadows. Component looks (radius, variants, button text colour) stay at Mantine's
 * defaults until the design system's components are final.
 *
 * Accessibility note: Mantine's filled variant puts white text on Sinkro blue (#3597d3), which is
 * 3.2:1 and fails WCAG AA for normal text. The design system uses near-black `on-blue` instead.
 * When that is settled, `autoContrast: true` (plus a `luminanceThreshold`) fixes it here.
 */

type Anchors = Partial<Record<number, string>>

const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const rgbToHex = (rgb: number[]) =>
  '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
const mix = (a: string, b: string, t: number) => {
  const [ra, rb] = [hexToRgb(a), hexToRgb(b)]
  return rgbToHex(ra.map((v, i) => v + (rb[i] - v) * t))
}

/** A 10-shade Mantine tuple: anchored shades come from tokens, the rest are interpolated. */
const scale = (anchors: Anchors): MantineColorsTuple => {
  const keys = Object.keys(anchors).map(Number)
  const shades = Array.from({ length: 10 }, (_, i) => {
    const anchor = anchors[i]
    if (anchor) return anchor
    const lo = Math.max(...keys.filter((k) => k < i))
    const hi = Math.min(...keys.filter((k) => k > i))
    return mix(anchors[lo]!, anchors[hi]!, (i - lo) / (hi - lo))
  })
  return shades as unknown as MantineColorsTuple
}

const sinkro = scale({
  0: color('blue-soft'),
  6: color('blue'),
  8: color('blue-strong'),
  9: color('blue-deep'),
})

const steel = scale({
  0: color('surface-100'),
  1: color('surface-200'),
  2: color('line'),
  5: color('line-strong'),
  7: color('ink-muted'),
  9: color('ink'),
})

const signal = scale({ 0: '#fef8e6', 6: color('signal'), 9: '#6b5102' })

const heading = (name: string) => {
  const s = typeStyle(name)
  return { fontSize: s.fontSize, lineHeight: s.lineHeight, fontWeight: String(s.fontWeight) }
}

const text = (name: string) => typeStyle(name)

export const theme = createTheme({
  colors: { sinkro, steel, signal },
  primaryColor: 'sinkro',
  primaryShade: 6,
  black: color('ink'),
  white: color('surface'),

  fontFamily:
    'var(--font-sans), var(--font-sans-ext), system-ui, -apple-system, "Segoe UI", sans-serif',
  fontFamilyMonospace:
    'var(--font-mono), var(--font-mono-ext), ui-monospace, "SFMono-Regular", Menlo, monospace',
  headings: {
    fontFamily: 'var(--font-display), var(--font-display-ext), "Arial Black", system-ui, sans-serif',
    fontWeight: '700',
    sizes: {
      h1: heading('h1'),
      h2: heading('h2'),
      h3: heading('h3'),
      h4: { fontSize: text('body').fontSize, lineHeight: text('body').lineHeight, fontWeight: '700' },
      h5: { fontSize: text('body-sm').fontSize, lineHeight: text('body-sm').lineHeight, fontWeight: '700' },
      h6: { fontSize: text('sku').fontSize, lineHeight: text('sku').lineHeight, fontWeight: '700' },
    },
  },

  // xs sku · sm body-sm · md body · lg body-lg · xl price
  fontSizes: {
    xs: text('sku').fontSize,
    sm: text('body-sm').fontSize,
    md: text('body').fontSize,
    lg: text('body-lg').fontSize,
    xl: text('price').fontSize,
  },
  lineHeights: {
    xs: text('sku').lineHeight,
    sm: text('body-sm').lineHeight,
    md: text('body').lineHeight,
    lg: text('body-lg').lineHeight,
    xl: text('price').lineHeight,
  },

  // space-2 … space-6
  spacing: {
    xs: space('space-2'),
    sm: space('space-3'),
    md: space('space-4'),
    lg: space('space-5'),
    xl: space('space-6'),
  },

  shadows: {
    sm: shadow('shadow-1'),
    md: shadow('shadow-2'),
  },
})
