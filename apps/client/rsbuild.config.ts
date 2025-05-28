import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  server: {},
  html: {
    title: 'Intevue',
  },
  tools: {
    postcss: () => {
      return {
        postcssOptions: {
          plugins: [require('@tailwindcss/postcss')],
        },
      };
    },
  },
});
