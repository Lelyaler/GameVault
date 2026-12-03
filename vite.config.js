import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/GameVault/' : '/',
  plugins: [tailwindcss()],
  build: {
    target: 'es2022',
    cssCodeSplit: true,
  },
}));
