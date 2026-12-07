'use client'
import { Button } from '@mantine/core'
import { CopyIcon } from '@payloadcms/ui/icons/Copy'
import { useState } from 'react'

import classes from './Code.module.css'

export function CopyButton({ code }: { code: string }) {
  const [text, setText] = useState('Kopiraj')

  function updateCopyStatus() {
    if (text === 'Kopiraj') {
      setText(() => 'Kopirano')
      setTimeout(() => {
        setText(() => 'Kopiraj')
      }, 1000)
    }
  }

  return (
    <div className={classes.copy}>
      <Button
        onClick={async () => {
          await navigator.clipboard.writeText(code)
          updateCopyStatus()
        }}
        rightSection={<CopyIcon />}
        size="xs"
        variant="default"
      >
        {text}
      </Button>
    </div>
  )
}
