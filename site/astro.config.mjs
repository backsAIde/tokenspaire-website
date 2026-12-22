// Static build for IONOS web hosting: plain files in dist/, no server code.
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tokenspaire.de',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // every stylesheet as a file, so the Content-Security-Policy needs no inline <style>
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // no data: URLs for fonts or images, everything is a file on our own server
      assetsInlineLimit: 0,
    },
  },
});
