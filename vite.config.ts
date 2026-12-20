import { defineConfig } from 'vite';

export default defineConfig({
  // Menggunakan relative path agar hasil build di folder dist/ kompatibel
  // baik di root domain maupun di dalam subfolder pada static hosting / VPS.
  base: './',
});
