import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isRootHost = Boolean(process.env.CF_PAGES || process.env.VERCEL || process.env.ROOT_BASE === '1');

export default defineConfig({
  base: isRootHost ? '/' : '/lekhalab/',
  plugins: [react()],
});
