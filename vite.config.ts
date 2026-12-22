import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// On the staging site, tell search engines not to index any page.
function noindexOnStaging(isStaging: boolean): Plugin {
  return {
    name: 'noindex-on-staging',
    transformIndexHtml(html) {
      if (!isStaging) return html;
      return html.replace('<head>', '<head>\n    <meta name="robots" content="noindex, nofollow" />');
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const isStaging = env.VITE_DEPLOY_ENV === 'staging';

  return {
    plugins: [react(), noindexOnStaging(isStaging)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
