import { TextInput } from '@mantine/core'
import type { EmailField } from '@payloadcms/plugin-form-builder/types'
import React from 'react'
import type { FieldErrorsImpl, FieldValues, UseFormRegister } from 'react-hook-form'

import { fieldError } from '../Error'
import { Width } from '../Width'

export const Email: React.FC<
  EmailField & {
    errors: Partial<FieldErrorsImpl>
    register: UseFormRegister<FieldValues>
  }
> = ({ name, defaultValue, errors, label, register, required, width }) => {
  return (
    <Width width={width}>
      <TextInput
        defaultValue={defaultValue}
        error={fieldError(errors, name)}
        id={name}
        label={label}
        withAsterisk={!!required}
        type="email"
        {...register(name, { pattern: /^\S[^\s@]*@\S+$/, required })}
      />
    </Width>
  )
}
