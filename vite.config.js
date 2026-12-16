import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub project Pages hosts the site under /pvc/, not at the domain root.
const pages = process.env.VITE_GITHUB_PAGES === 'true';
const pagesBase = '/pvc/';
export default defineConfig({
  base: pages ? pagesBase : '/',
  plugins: [
    react(),
    // Existing public asset paths are root-relative. Prefix them for project Pages,
    // while leaving API requests alone (Pages cannot run the Express server).
    ...(pages ? [{
      name: 'pages-public-assets',
      enforce: 'pre',
      transform(code, id) {
        if (!/\.(jsx?|css)(\?|$)/.test(id) || id.includes('/node_modules/')) return null;
        return code.replace(/\/(images|downloads)\//g, `${pagesBase}$1/`);
      },
    }] : []),
  ],
  server: { host: '0.0.0.0', port: 5173, strictPort: false, allowedHosts: true },
  build: { outDir: 'dist' },
});
