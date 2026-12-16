import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` produit un unique fichier dist/index.html,
// consultable hors connexion (pratique dans les transports).
export default defineConfig({
  plugins: [preact(), tailwindcss(), viteSingleFile()],
  server: { host: true },
});
