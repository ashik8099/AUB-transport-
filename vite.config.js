import { defineConfig } from 'vite'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
const skip = new Set(['node_modules', 'dist', 'src', 'supabase', '.git', 'public'])
const input = {}

function collect(dir, prefix = '') {
  for (const entry of readdirSync(resolve(root, dir), { withFileTypes: true })) {
    if (skip.has(entry.name)) continue
    if (entry.isDirectory()) {
      collect(`${dir}/${entry.name}`, `${prefix}${entry.name}/`)
    } else if (entry.name.endsWith('.html')) {
      const key = (prefix + entry.name.slice(0, -5)).replace(/[^\w-]/g, '_')
      input[key] = resolve(root, dir, entry.name)
    }
  }
}

collect('.')

export default defineConfig({
  base: './',
  build: { rollupOptions: { input } },
  server: { port: 5173, open: false }
})
