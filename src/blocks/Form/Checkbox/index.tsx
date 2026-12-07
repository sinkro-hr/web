import { Checkbox as MantineCheckbox } from '@mantine/core'
import type { CheckboxField } from '@payloadcms/plugin-form-builder/types'
import React from 'react'
import type { FieldErrorsImpl, FieldValues, UseFormRegister } from 'react-hook-form'

import { fieldError } from '../Error'
import { Width } from '../Width'

export const Checkbox: React.FC<
  CheckboxField & {
    errors: Partial<FieldErrorsImpl>
    register: UseFormRegister<FieldValues>
  }
> = ({ name, defaultValue, errors, label, register, required, width }) => {
  return (
    <Width width={width}>
      <MantineCheckbox
        defaultChecked={defaultValue}
        error={fieldError(errors, name)}
        id={name}
        label={required ? `${label} *` : label}
        {...register(name, { required })}
      />
    </Width>
  )
}
