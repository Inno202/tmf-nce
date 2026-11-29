// Browser checks only: the app with Firebase replaced by an in-memory stand-in (tests/mock).
import { defineConfig, mergeConfig } from 'vite';
import base from './vite.config';
import path from 'path';
const m = (f: string) => path.resolve(__dirname, 'tests/mock', f);
export default defineConfig(env => mergeConfig((base as any)(env), {
  resolve: { alias: { 'firebase/firestore': m('firestore.ts'), 'firebase/auth': m('auth.ts'), 'firebase/storage': m('storage.ts'), 'firebase/app': m('app.ts'), 'firebase/app-check': m('app.ts') } },
  build: { outDir: 'dist-mock' },
}));
