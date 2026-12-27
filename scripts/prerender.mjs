import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { render, routeSeo } from '../dist-ssr/prerender.js'

const source = await readFile('dist/index.html', 'utf8')
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
for (const [path, seo] of Object.entries(routeSeo)) {
  const canonical = 'https://shinederu.ch' + path
  const schema = seo.structuredData?.length ? '<script id="shinederu-route-structured-data" type="application/ld+json">'
    + JSON.stringify(seo.structuredData).replaceAll('<', '\\u003c') + '</script>' : ''
  const markup = await render(path)
  const page = source
    .replace(/<title>.*?<\/title>/, '<title>' + escape(seo.title) + '</title>')
    .replace(/<script id="shinederu-route-structured-data"[\s\S]+?<\/script>/, () => schema)
    .replace(/(<meta\s+(?:name|property)="(?:og:|twitter:)?description"\s+content=")[^"]*/g, '$1' + escape(seo.description))
    .replace(/(<meta\s+(?:name|property)="(?:og:|twitter:)title"\s+content=")[^"]*/g, '$1' + escape(seo.title))
    .replace(/(<meta property="og:type" content=")[^"]*/, '$1' + (seo.ogType ?? 'website'))
    .replace(/(<meta name="robots" content=")[^"]*/, '$1' + (seo.robots ?? 'index, follow'))
    .replace(/(<meta property="og:url" content="|<link rel="canonical" href=")[^"]*/g, '$1' + canonical)
    .replace('<div id="app"></div>', () => '<div id="app">' + markup + '</div>')
  if (!page.includes('<header') || !page.includes(canonical)) throw new Error('Invalid HTML for ' + path)
  const directory = path === '/' ? 'dist' : 'dist' + path
  await mkdir(directory, {recursive: true})
  await writeFile(directory + '/index.html', page)
}
