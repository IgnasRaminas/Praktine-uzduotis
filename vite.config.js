import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const clientRoot = fileURLToPath(new URL('./client/', import.meta.url));

export default defineConfig(({ mode }) => {
  const { PORT } = loadEnv(mode, projectRoot, 'PORT');

  return {
    root: clientRoot,
    plugins: [react()],
    server: {
      proxy: {
        '/api': `http://127.0.0.1:${PORT || 3000}`,
      },
    },
  };
});
