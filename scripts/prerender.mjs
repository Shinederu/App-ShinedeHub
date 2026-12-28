import { readFile, readdir, rename, mkdir, writeFile } from 'node:fs/promises'
import { render, routeSeo } from '../dist-ssr/prerender.js'

const source = await readFile('dist/index.html', 'utf8')
// Git and older Windows checkouts differ in case. Keep the existing public URL on Linux.
const dashboard = 'dist/img/dashboard/'
const avatars = (await readdir(dashboard)).filter(name => name.toLowerCase() === 'profile.gif')
if (avatars.length !== 1) throw new Error('Missing or ambiguous dashboard image: Profile.gif')
if (avatars[0] !== 'Profile.gif') await rename(dashboard + avatars[0], dashboard + 'Profile.gif')
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
// Keep the license alongside the local font files, independent of CSS minification.
const poppinsLicense = await readFile('node_modules/@fontsource/poppins/LICENSE', 'utf8')
await writeFile('dist/assets/poppins-license.html',
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex">'
  + '<title>Poppins · SIL Open Font License</title><pre>' + escape(poppinsLicense) + '</pre></html>')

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
