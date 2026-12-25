import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

function cleanProjectRoute(server) {
  server.middlewares.use((request, _response, next) => {
    if (/^\/projects\/?(?:\?|$)/.test(request.url)) {
      request.url = request.url.replace(/^\/projects\/?(?=\?|$)/, '/projects.html');
    }
    next();
  });
}

export default defineConfig({
  plugins: [{
    name: 'project-directory-route',
    configureServer: cleanProjectRoute,
    configurePreviewServer: cleanProjectRoute,
  }],
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        projects: fileURLToPath(new URL('./projects.html', import.meta.url)),
      },
    },
  },
});
