import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Adds a Content Security Policy to production builds, so injected markup
 * cannot run scripts or send data to other hosts. Skipped in development,
 * where Vite relies on inline scripts.
 */
function contentSecurityPolicy(supabaseUrl: string | undefined): Plugin {
  const origin = supabaseUrl ? new URL(supabaseUrl).origin : ''
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    'font-src https://fonts.gstatic.com',
    "img-src 'self' https: data: blob:",
    `connect-src 'self' ${origin} ${origin.replace(/^http/, 'ws')}`.trim(),
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ],
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), tailwindcss(), contentSecurityPolicy(env.VITE_SUPABASE_URL)],
    build: {
      rolldownOptions: {
        output: {
          // The Supabase client is shared by the public site and admin. Keep it
          // separate so unchanged library code can stay cached across deploys.
          codeSplitting: {
            groups: [{ name: 'supabase', test: /[\\/]node_modules[\\/]@supabase[\\/]/ }],
          },
        },
      },
    },
  }
})
