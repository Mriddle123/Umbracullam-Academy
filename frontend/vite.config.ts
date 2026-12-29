import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
// A relative base works at any GitHub Pages path, with or without a custom domain.
export default defineConfig({ base: './', plugins: [react(), tailwindcss()], server: { port: 5173, fs: { allow: ['..'] } } });
