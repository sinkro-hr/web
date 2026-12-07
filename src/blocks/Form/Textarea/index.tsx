import { Textarea as MantineTextarea } from '@mantine/core'
import type { TextField } from '@payloadcms/plugin-form-builder/types'
import React from 'react'
import type { FieldErrorsImpl, FieldValues, UseFormRegister } from 'react-hook-form'

import { fieldError } from '../Error'
import { Width } from '../Width'

export const Textarea: React.FC<
  TextField & {
    errors: Partial<FieldErrorsImpl>
    register: UseFormRegister<FieldValues>
  }
> = ({ name, defaultValue, errors, label, register, required, width }) => {
  return (
    <Width width={width}>
      <MantineTextarea
        defaultValue={defaultValue}
        error={fieldError(errors, name)}
        id={name}
        label={label}
        withAsterisk={!!required}
        autosize
        minRows={3}
        {...register(name, { required })}
      />
    </Width>
  )
}
