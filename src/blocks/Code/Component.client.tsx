'use client'
import { Highlight, themes } from 'prism-react-renderer'
import React from 'react'

import classes from './Code.module.css'
import { CopyButton } from './CopyButton'

type Props = {
  code: string
  language?: string
}

export const Code: React.FC<Props> = ({ code, language = '' }) => {
  if (!code) return null

  return (
    <Highlight code={code} language={language} theme={themes.vsDark}>
      {({ getLineProps, getTokenProps, tokens }) => (
        <pre className={classes.pre}>
          {tokens.map((line, i) => (
            <div key={i} {...getLineProps({ className: classes.line, line })}>
              <span className={classes.lineNumber}>{i + 1}</span>
              <span className={classes.lineContent}>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </span>
            </div>
          ))}
          <CopyButton code={code} />
        </pre>
      )}
    </Highlight>
  )
}
