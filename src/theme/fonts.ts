import localFont from 'next/font/local'

/**
 * Sinkro fonts, self-hosted from the design system's woff2 files (./fonts).
 *
 * Each family ships as a `latin` and a `latin-ext` subset (č ć đ š ž live in latin-ext). next/font
 * can't set a unicode-range per file, so each subset is its own font with its own range, and the
 * theme lists both in every font stack. The unicode ranges match `type.fonts` in tokens.json.
 * adjustFontFallback is off everywhere: a metric-matched fallback (Arial) would cover č ć đ š ž
 * and win before the latin-ext face is reached.
 * Arguments must stay literal: next/font reads them at build time.
 */

export const montserrat = localFont({
  src: './fonts/Montserrat-latin-var.woff2',
  weight: '100 900',
  variable: '--font-display',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})

export const montserratExt = localFont({
  src: './fonts/Montserrat-latin-ext-var.woff2',
  weight: '100 900',
  variable: '--font-display-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
})

export const plexSans = localFont({
  src: [
    { path: './fonts/IBMPlexSans-latin-400.woff2', weight: '400' },
    { path: './fonts/IBMPlexSans-latin-500.woff2', weight: '500' },
    { path: './fonts/IBMPlexSans-latin-600.woff2', weight: '600' },
    { path: './fonts/IBMPlexSans-latin-700.woff2', weight: '700' },
  ],
  variable: '--font-sans',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})

export const plexSansExt = localFont({
  src: [
    { path: './fonts/IBMPlexSans-latin-ext-400.woff2', weight: '400' },
    { path: './fonts/IBMPlexSans-latin-ext-500.woff2', weight: '500' },
    { path: './fonts/IBMPlexSans-latin-ext-600.woff2', weight: '600' },
    { path: './fonts/IBMPlexSans-latin-ext-700.woff2', weight: '700' },
  ],
  variable: '--font-sans-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
})

export const plexMono = localFont({
  src: [
    { path: './fonts/IBMPlexMono-latin-400.woff2', weight: '400' },
    { path: './fonts/IBMPlexMono-latin-500.woff2', weight: '500' },
  ],
  variable: '--font-mono',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})

export const plexMonoExt = localFont({
  src: [
    { path: './fonts/IBMPlexMono-latin-ext-400.woff2', weight: '400' },
    { path: './fonts/IBMPlexMono-latin-ext-500.woff2', weight: '500' },
  ],
  variable: '--font-mono-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF' }],
})

/** Class names that define every --font-* variable. Put them on <html>. */
export const fontVariables = [
  montserrat.variable,
  montserratExt.variable,
  plexSans.variable,
  plexSansExt.variable,
  plexMono.variable,
  plexMonoExt.variable,
].join(' ')
