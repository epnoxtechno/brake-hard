// Bundles src/ into one self-contained index.html (code, fonts and Three.js all inside).
import {buildSync} from 'esbuild'
import {readFileSync, writeFileSync} from 'node:fs'

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8')
const font = p => readFileSync(new URL('node_modules/@fontsource/' + p, import.meta.url)).toString('base64')

// engine.js and game.js share one scope, so they are joined before bundling
const js = buildSync({
  stdin: {contents: read('src/engine.js') + read('src/game.js'), resolveDir: new URL('.', import.meta.url).pathname, loader: 'js'},
  bundle: true, minify: true, write: false, format: 'iife', target: 'es2020', legalComments: 'none'
}).outputFiles[0].text.replaceAll('</script', '<\\/script')

const html = read('src/shell.html')
  .replace('__F1__', () => font('racing-sans-one/files/racing-sans-one-latin-400-normal.woff2'))
  .replace('__F2__', () => font('barlow-condensed/files/barlow-condensed-latin-600-normal.woff2'))
  .replace('__JS__', () => '/* Three.js r180, MIT licence, (c) 2010-2025 three.js authors */' + js)
writeFileSync(new URL('index.html', import.meta.url), html)
console.log(`index.html: ${Math.round(html.length / 1024)} KB`)
