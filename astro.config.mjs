import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://psicarolinaromar.com.br',
  compressHTML: true,
  devToolbar: { enabled: false },
  build: {
    inlineStylesheets: 'auto',
  },
});
