import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const allowed = new Set(['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause'])
const project = resolve('.')

// Rollup exposes the modules included in its JavaScript chunks. Tailwind's
// generated CSS is accounted for separately; build-only tools are not shipped.
export function bundleNotices() {
  return {
    name: 'cognivora-bundle-notices',
    apply: 'build',
    generateBundle(_, bundle) {
      const roots = new Set([resolve(project, 'node_modules', 'tailwindcss')])
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue
        for (const id of Object.keys(chunk.modules)) {
          const normalized = id.replaceAll('\\', '/').replace(/^\0/, '')
          const start = normalized.lastIndexOf('/node_modules/')
          if (start < 0) continue
          const match = normalized.slice(start + 14).match(/^((?:@[^/]+\/)?[^/]+)\//)
          if (!match) throw Error('Unable to identify bundled package')
          roots.add(normalized.slice(0, start + 14) + match[1])
        }
      }
      const notices = ['Cognivora AI — distribution notices', readFileSync(resolve(project, 'LICENSE'), 'utf8')]
      const seen = new Set()
      for (const root of [...roots].sort()) {
        const meta = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
        const key = meta.name + '@' + meta.version
        if (seen.has(key)) continue
        seen.add(key)
        if (!allowed.has(meta.license)) throw Error('Bundle license requires review: ' + key + ' ' + meta.license)
        const files = readdirSync(root).filter(name => /^(license|licence|copying|notice)(?:[._-].*)?$/i.test(name))
        if (!files.some(name => /^(license|licence|copying)/i.test(name))) throw Error('License text missing: ' + key)
        notices.push('=== ' + key + ' | ' + meta.license + ' ===')
        for (const file of files.sort()) notices.push(file + '\n' + readFileSync(resolve(root, file), 'utf8'))
      }
      this.emitFile({ type: 'asset', fileName: 'THIRD_PARTY_NOTICES.txt', source: notices.join('\n\n') + '\n' })
      console.log('Bundle notices included: ' + [...seen].sort().join(', '))
    },
  }
}
