const config = {
  plugins: {
    'postcss-preset-mantine': {},
    'postcss-simple-vars': {
      // Mantine's default breakpoints, for use as $mantine-breakpoint-* in CSS modules.
      variables: {
        'mantine-breakpoint-xs': '36em',
        'mantine-breakpoint-sm': '48em',
        'mantine-breakpoint-md': '62em',
        'mantine-breakpoint-lg': '75em',
        'mantine-breakpoint-xl': '88em',
      },
    },
  },
}

export default config
