import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { dirname, resolve, sep } from 'node:path'
import { stripProSfc } from './scripts/pro-strip.mjs'

function proTemplateStrip(edition: string): Plugin {
  return {
    name: 'fb-pro-template-strip',
    enforce: 'pre',
    transform(code, id) {
      if (edition !== 'free' || !id.endsWith('.vue')) {
        return null
      }
      return { code: stripProSfc(code, id), map: null }
    },
  }
}

function proStub(edition: string): Plugin {
  const STUB = '\0fb-pro-stub'
  const proDir = `${sep}src${sep}pro${sep}`
  return {
    name: 'fb-pro-stub',
    enforce: 'pre',
    resolveId(source, importer) {
      if (edition !== 'free' || !importer || !source.startsWith('.')) {
        return null
      }
      const target = resolve(dirname(importer.split('?')[0]), source)
      return target.includes(proDir) ? STUB : null
    },
    load(id) {
      return id === STUB ? { code: 'export default {}', syntheticNamedExports: true } : null
    },
  }
}

export default defineConfig(({ mode }) => {
  const isRenderer = mode === 'renderer'
  const name = isRenderer ? 'renderer' : 'builder'
  const entry = isRenderer ? 'src/renderer/main.js' : 'src/builder/main.ts'
  const edition = process.env.FB_EDITION === 'free' ? 'free' : 'pro'

  return {
    plugins: [proStub(edition), proTemplateStrip(edition), vue()],
    base: './',
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
      __FB_PRO__: JSON.stringify(edition === 'pro'),
    },
    build: {
      outDir: `assets/dist/${edition}`,
      emptyOutDir: false,
      cssCodeSplit: false,
      assetsInlineLimit: 0,
      rollupOptions: {
        input: resolve(__dirname, entry),
        output: {
          format: 'iife',
          name: isRenderer ? 'FunnelNodeRenderer' : 'FunnelNodeBuilder',
          inlineDynamicImports: true,
          entryFileNames: `${name}.js`,
          assetFileNames: (info) => {
            const assetName = info.name ?? ''
            if (assetName.endsWith('.css')) {
              return `${name}.css`
            }
            return '[name][extname]'
          },
        },
      },
    },
  }
})
