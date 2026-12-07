import type { FieldErrorsImpl } from 'react-hook-form'

/** The error text for a form field, or undefined when the field is valid. */
export const fieldError = (errors: Partial<FieldErrorsImpl>, name: string): string | undefined => {
  if (!errors[name]) return undefined
  return (errors[name]?.message as string) || 'Ovo polje je obavezno.'
}
