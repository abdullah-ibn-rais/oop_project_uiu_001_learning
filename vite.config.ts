import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

const STATIC_ROOT_FILES = ['sqlite-section.js', 'backend-section.js', 'phase-1.js', 'phase-2.js', 'phase-3.js', 'phase-4.js', 'phase-5.js', 'phase-6.js', 'diagrams.js', 'sandbox.js', 'labs.js', 'curriculum.js', 'progress-txt.js', 'bn-ui.js', 'bn-steps.js', 'bn-lessons.js', 'app.js'];

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      {
        name: 'copy-plain-scripts-to-dist',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          for (const file of STATIC_ROOT_FILES) {
            const src = path.resolve(__dirname, file);
            const dest = path.resolve(distDir, file);
            if (fs.existsSync(src)) {
              fs.copyFileSync(src, dest);
            }
          }
          const pyodideSrc = path.resolve(__dirname, 'node_modules', 'pyodide');
          const pyodideDest = path.resolve(distDir, 'pyodide');
          if (fs.existsSync(pyodideSrc)) {
            fs.cpSync(pyodideSrc, pyodideDest, {recursive: true});
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {index: path.resolve(__dirname, 'index.html'), notes: path.resolve(__dirname, 'notes.html')},
      },
    },
    worker: {format: 'es' as const},
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      // The learner's own project is saved inside this folder and must not reload the page.
      watch: process.env.DISABLE_HMR === 'true' ? null : {ignored: ['**/campus_coin/**', '**/playground/**', '**/campus_coin_solo/**', '**/build-progress.json*', '**/progress.txt']},
    },
  };
});
