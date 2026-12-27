import { readFileSync } from 'node:fs'

for (const path of ['.env', '.env.production']) {
  const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8')
  if (/^\s*VITE_\w*(?:API_KEY|SECRET|PASSWORD|PRIVATE_KEY|ACCESS_TOKEN)\s*=|AIza[\w-]{35}/m.test(source)) {
    throw new Error('Variable sensible interdite dans ' + path)
  }
}
