import { copyFile, mkdir } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
await copyFile('src/server.cjs', 'dist/server.cjs');
console.log('Built dist/server.cjs');
