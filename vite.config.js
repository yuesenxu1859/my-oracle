import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'

import { cloudflare } from "@cloudflare/vite-plugin";
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'fs';
import { resolve, join } from 'path';

function copyFunctionsPlugin() {
  return {
    name: 'copy-functions',
    closeBundle() {
      const srcDir = resolve(__dirname, 'functions');
      const destDir = resolve(__dirname, 'dist', 'functions');
      
      function copyDir(src, dest) {
        if (!existsSync(dest)) {
          mkdirSync(dest, { recursive: true });
        }
        const files = readdirSync(src);
        files.forEach(file => {
          const srcPath = join(src, file);
          const destPath = join(dest, file);
          const stat = statSync(srcPath);
          if (stat.isDirectory()) {
            copyDir(srcPath, destPath);
          } else {
            copyFileSync(srcPath, destPath);
          }
        });
      }
      
      if (existsSync(srcDir)) {
        copyDir(srcDir, destDir);
        console.log('✅ Functions directory copied to dist');
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), cloudflare(), copyFunctionsPlugin()],
  css: {
    transformer: 'postcss',
    postcss: {
      plugins: [
        tailwindcss(),
        autoprefixer(),
      ],
    },
  },
})
