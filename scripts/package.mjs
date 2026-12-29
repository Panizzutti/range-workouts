import { readFile, writeFile, mkdir, copyFile, readdir, access } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { extname } from 'node:path'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'

const output = 'dist/client'
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mesh': 'application/octet-stream',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
}
const sha = (buf) => createHash('sha256').update(buf).digest('hex')
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const list = (await readdir('licenses')).filter((n) => n.endsWith('.txt')).sort()
const credits = await Promise.all(
  list.map(
    async (f) =>
      '<details><summary>' +
      escape(f.replace('.txt', '')) +
      '</summary><pre>' +
      escape(await readFile('licenses/' + f, 'utf8')) +
      '</pre></details>',
  ),
)
await writeFile(
  output + '/credits.html',
  [
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Range · Credits</title>',
    '<style>body{margin:auto;max-width:760px;padding:calc(32px + env(safe-area-inset-top)) 20px 60px;background:#0b0d0f;color:#f6faf8;font:16px/1.6 system-ui}a{color:#78f3b4}summary{cursor:pointer;padding:12px 0;color:#78f3b4;text-transform:capitalize}pre{white-space:pre-wrap;overflow-wrap:anywhere}details{border-bottom:1px solid #fff2}</style>',
    '<a href="/">Range</a><h1>Credits</h1>',
    '<p>The 3D figure adapts the CC0 MakeHuman mesh and weights by Data Collection AB, Joel Palmius and Jonas Hauquier. Front and back muscle illustrations adapt path data from react-native-body-highlighter by ELABBASSI Hicham.</p>',
    '<p>Typography by Manrope and Barlow Condensed. Interface icons by Lucide. 3D rendering by Three.js. Session photographs are generated illustrations of fictional adults.</p>',
    ...credits,
    '</html>',
  ].join('\n'),
)
const paths = []
async function scan(dir) {
  for (const f of await readdir(output + dir, { withFileTypes: true })) {
    const path = dir + '/' + f.name
    if (f.isDirectory()) await scan(path)
    else if (path !== '/sw.js') paths.push(path)
  }
}
await scan('')
paths.sort()
const assets = {}
const fingerprints = {}
let size = 0
async function pack(file) {
  const type = mime[extname(file)]
  if (!type) throw Error('Missing media type for ' + file)
  const buf = await readFile(output + file)
  fingerprints[file] = sha(buf)
  const gz = gzipSync(buf, { level: 9 })
  const gzip = gz.length + 128 < buf.length
  size += buf.length
  assets[file] = {
    type,
    bytes: (gzip ? gz : buf).toString('base64'),
    gzip,
    etag: '"' + sha(buf).slice(0, 24) + '"',
  }
}
for (const path of paths) await pack(path)
const sw = await readFile('worker/service-worker.js', 'utf8')
const rev = sha(JSON.stringify(paths.map((p) => [p, assets[p].etag])) + sw).slice(0, 16)
await writeFile(
  output + '/sw.js',
  'const VERSION="' +
    rev +
    '",DIGESTS=' +
    JSON.stringify(fingerprints) +
    ',PRECACHE=Object.keys(DIGESTS);\n' +
    sw,
)
await pack('/sw.js')
await mkdir('dist/server', { recursive: true })
const result = await build({
  entryPoints: ['worker/index.ts'],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  platform: 'browser',
  write: false,
  minify: true,
  legalComments: 'none',
})
const code = 'const ASSETS=' + JSON.stringify(assets) + ';\n' + result.outputFiles[0].text
await writeFile('dist/server/index.js', code)
if (
  await access('.openai/hosting.json')
    .then(() => true)
    .catch(() => false)
) {
  await mkdir('dist/.openai', { recursive: true })
  await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json')
}
console.log(
  'Offline cache ' +
    rev +
    ' includes ' +
    paths.length +
    ' assets · ' +
    (size / 1048576).toFixed(2) +
    ' MiB. Worker ' +
    (gzipSync(code).length / 1048576).toFixed(2) +
    ' MiB compressed.',
)
