import { Select as MantineSelect } from '@mantine/core'
import type { SelectField } from '@payloadcms/plugin-form-builder/types'
import React from 'react'
import type { Control, FieldErrorsImpl } from 'react-hook-form'
import { Controller } from 'react-hook-form'

import { fieldError } from '../Error'
import { Width } from '../Width'

export const Select: React.FC<
  SelectField & {
    control: Control
    errors: Partial<FieldErrorsImpl>
  }
> = ({ name, control, errors, label, options, defaultValue, required, width }) => {
  return (
    <Width width={width}>
      <Controller
        control={control}
        defaultValue={defaultValue}
        name={name}
        render={({ field: { onBlur, onChange, value } }) => (
          <MantineSelect
            data={options}
            error={fieldError(errors, name)}
            id={name}
            label={label}
            onBlur={onBlur}
            onChange={(val) => onChange(val ?? '')}
            placeholder={label}
            searchable
            value={value || null}
            withAsterisk={!!required}
          />
        )}
        rules={{ required }}
      />
    </Width>
  )
}
