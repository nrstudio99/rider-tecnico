import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      workbox: { globPatterns: ['**/*.{js,css,html,woff,woff2,svg,png}'] },
      manifest: {
        name: 'Rider Técnico', short_name: 'Rider', lang: 'pt-PT', display: 'standalone',
        start_url: './', background_color: '#f5f7fa', theme_color: '#1f2933', icons: [],
      },
    }),
  ],
  test: { globals: true, environment: 'jsdom', include: ['tests/unit/**/*.test.{ts,tsx}'] },
});
