import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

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
          plugins: [tailwindcss, autoprefixer],
        },
      };
    },
  },
});
