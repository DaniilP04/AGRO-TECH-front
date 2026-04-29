const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
  theme: {
    extend: {
      transitionProperty: {
        'all': 'all',
      },
    },
  },
};

export default config;