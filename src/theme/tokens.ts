/**
 * Typed access to the Sinkro design system tokens.
 *
 * `tokens.json` is a verbatim copy of `project/tokens.json` from the Sinkro design system
 * (claude.ai artifact 2d325bd4-5429-4fdd-aae7-073382367699). Do not edit it here: change the
 * design system, then copy the file over again.
 */
import tokens from './tokens.json'

type ThemedValue = string | { light: string; dark?: string }

type TypeStyle = {
  name: string
  fontSize: string
  lineHeight: string
  fontWeight: number
  letterSpacing?: string
}

type TypeGroup = { name: string; family: string; styles: TypeStyle[] }

const light = (value: ThemedValue): string => (typeof value === 'string' ? value : value.light)
const dark = (value: ThemedValue): string =>
  typeof value === 'string' ? value : (value.dark ?? value.light)

const findToken = (list: { name: string; value: ThemedValue }[], name: string) => {
  const token = list.find((t) => t.name === name)
  if (!token) throw new Error(`Design token "${name}" is missing from tokens.json`)
  return token
}

/** Light-theme value of a colour token, e.g. `color('blue')` → `#3597d3`. */
export const color = (name: string): string => light(findToken(tokens.color.tokens, name).value)

export const colorTokens = tokens.color.tokens.map((t) => ({
  name: t.name,
  light: light(t.value),
  dark: dark(t.value),
}))

export const spacingTokens = tokens.spacing.tokens
export const radiusTokens = tokens.radius.tokens
export const shadowTokens = tokens.shadow.tokens.map((t) => ({
  name: t.name,
  light: light(t.value),
  dark: dark(t.value),
}))

/** Spacing token value, e.g. `space('space-4')` → `16px`. */
export const space = (name: string): string => light(findToken(spacingTokens, name).value)

/** Shadow token value (light theme), e.g. `shadow('shadow-1')`. */
export const shadow = (name: string): string => light(findToken(tokens.shadow.tokens, name).value)

export const typeGroups = tokens.type.groups as TypeGroup[]

export const typeStyle = (name: string): TypeStyle => {
  for (const group of typeGroups) {
    const style = group.styles.find((s) => s.name === name)
    if (style) return style
  }
  throw new Error(`Type style "${name}" is missing from tokens.json`)
}
