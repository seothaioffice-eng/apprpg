import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json';

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'จดดี - จดรายรับรายจ่าย',
        short_name: 'จดดี',
        description: 'จดรายรับรายจ่ายง่าย ๆ เห็นภาพการเงินของคุณในแต่ละเดือน',
        lang: 'th',
        start_url: '/',
        display: 'standalone',
        background_color: '#0a0a0a',
        theme_color: '#0a0a0a',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // แคชเฉพาะไฟล์ของแอป ไม่แคชข้อมูลส่วนตัวจาก API
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        // ฟอนต์แคชเมื่อถูกใช้งานจริง (ไม่โหลดล่วงหน้าทุกภาษา)
        runtimeCaching: [{ urlPattern: /\.woff2$/, handler: 'CacheFirst', options: { cacheName: 'fonts' } }],
        navigateFallbackDenylist: [/^\/functions\//],
      },
    }),
  ],
  test: {
    environment: 'node',
  },
});
