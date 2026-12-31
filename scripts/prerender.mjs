import { readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const ssrDir = path.join(rootDir, 'dist-ssr')
const templatePath = path.join(distDir, 'index.html')
const serverEntryPath = path.join(ssrDir, 'entry-server.js')

const PLACEHOLDER = '<!--app-html-->'

async function prerender() {
  const [template, serverModule] = await Promise.all([
    readFile(templatePath, 'utf8'),
    import(pathToFileURL(serverEntryPath).href),
  ])

  if (typeof serverModule.render !== 'function') {
    throw new Error('SSR entry must export a render() function.')
  }

  if (!template.includes(PLACEHOLDER)) {
    throw new Error(`Placeholder "${PLACEHOLDER}" not found in dist/index.html.`)
  }

  const appHtml = serverModule.render()
  if (!appHtml || !appHtml.includes('uucow')) {
    throw new Error('Prerendered HTML appears empty or missing expected brand content.')
  }

  const finalHtml = template.replace(PLACEHOLDER, appHtml)
  await writeFile(templatePath, finalHtml, 'utf8')
  await rm(ssrDir, { recursive: true, force: true })

  console.log(`Prerendered dist/index.html (${appHtml.length} bytes of SSR markup).`)
}

prerender().catch((error) => {
  console.error('Prerender failed:', error)
  process.exitCode = 1
})
