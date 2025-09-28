import * as esbuild from 'esbuild';
import { promises as fs } from 'fs';
import path from 'path';

async function build() {
  // Copy static files
  await fs.cp('public', 'dist', { recursive: true });
  
  // Build the worker
  await esbuild.build({
    entryPoints: ['src/index.tsx'],
    bundle: true,
    outfile: 'dist/_worker.js',
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    external: [],
    loader: {
      '.tsx': 'tsx',
      '.ts': 'ts'
    },
    define: {
      'process.env.NODE_ENV': '"production"'
    }
  });
  
  // Create routes config
  const routes = {
    version: 1,
    include: ['/*'],
    exclude: ['/static/*', '/*.js', '/*.css', '/*.ico']
  };
  
  await fs.writeFile('dist/_routes.json', JSON.stringify(routes, null, 2));
  
  console.log('Build complete!');
}

build().catch(console.error);