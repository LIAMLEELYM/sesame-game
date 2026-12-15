import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = import.meta.dirname;
const PARTS_DIR = path.resolve(ROOT_DIR, 'src/parts');

function gameParts() {
  const id = 'virtual:game';
  const resolved = '\0' + id;
  return {
    name: 'game-parts',
    resolveId(source, importer) {
      if (source === id) return resolved;
      if (importer === resolved && source.startsWith('.')) {
        return path.resolve(PARTS_DIR, source);
      }
    },
    load(source) {
      if (source !== resolved) return;
      const files = fs.readdirSync(PARTS_DIR)
        .filter(f => f.endsWith('.js') && !f.startsWith('__'))
        .sort();
      files.forEach(f => this.addWatchFile(path.join(PARTS_DIR, f)));
      return files
        .map(f => `// ---- ${f} ----\n` + fs.readFileSync(path.join(PARTS_DIR, f), 'utf8'))
        .join('\n');
    },
    handleHotUpdate(ctx) {
      if (ctx.file.startsWith(PARTS_DIR)) {
        ctx.server.ws.send({ type: 'full-reload' });
        return [];
      }
    }
  };
}

export default defineConfig(({ mode }) => ({
  base: './',
  optimizeDeps: {
    entries: ['index.html'],
  },
  plugins: [gameParts(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    target: 'es2020',
    chunkSizeWarningLimit: 4000,
  },
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
}));
