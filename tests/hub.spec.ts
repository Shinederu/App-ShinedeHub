import { test, expect, type Page } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'

const account = { id: 1, username: 'UtilisateurTest', email: 'demo@example.invalid', role: 'admin', is_admin: true, project_roles: {}, project_access: { is_global_admin: true, roles: {} } }
const project = { id: 1, code:'core', name:'ShinedeCore',is_active:true,description:'D'.repeat(240) }
const role = { id:1, project_id:1, label:'Super admin', role_key:'super_admin', is_active:true, permission_ids:[] }
async function fixture(page:Page, initial='admin') {
  let state = initial
  const calls:string[] = []
  const errors:string[] = []
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',async route=>{
    const url = new URL(route.request().url())
    if (url.hostname==='127.0.0.1') return route.continue()
    if (url.hostname!=='api.shinederu.ch') return route.abort()
    const body = route.request().postDataJSON() as Record<string,unknown>|null
    const action = String(url.searchParams.get('action') ?? body?.action)
    calls.push(action)
    if (action==='sessionActivity') return route.fulfill({json:{success:true,data:{active:state!=='guest'}}})
    if (action==='logout') state = 'guest'
    if (action==='login') state = 'admin'
    if (action==='me' && state==='guest') return route.fulfill({status:401,json:{success:false,error:'Session expirée'}})
    const user = state==='admin' ? account : {...account,role:'user',is_admin:false,project_access:{}}
    const data = {
      user, users:[user],projects:[project],roles:[role],permissions:[],announcements:[],
      items:[{id:1, actor_id:1, actor:'Test',action:'setUserProjectRoles', target_id:1, project_code:'core', created_at:'2026-12-27',before_state:[],after_state:['super_admin']}],
      next:null,
    }
    return route.fulfill({json:{success:true,data}})
  })
  return { calls, errors, expire:()=>{state='guest'} }
}
async function fits(page:Page){
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
}
for (const width of [390, 1280]) {
  test('public and protected pages at '+width,async ({page})=>{
    const mock = await fixture(page)
    await page.setViewportSize({width,height:870})
    for (const path of ['','projects','aboutme','community','channels','dashboard','users','profile','announcements','permissions']) {
      await page.goto('/'+path)
      await expect(page.getByRole('heading',{level:1})).toHaveCount(1)
      await expect(page.getByRole('link',{name:'Dashboard',exact:true})).toBeVisible()
      if (path==='users') {
        await expect(page.getByRole('columnheader',{name:'Utilisateur'})).toBeVisible()
        await page.getByRole('button',{name:'Gérer',exact:true}).click()
        const pseudo = page.getByLabel('Pseudo',{exact:true})
        await expect(pseudo).toBeVisible()
        await pseudo.scrollIntoViewIfNeeded()
        await expect(pseudo).toBeInViewport({ratio:1})
      }
      await fits(page)
    }
    for (const tab of ['Rôles','Permissions','Utilisateurs','Historique']) {
      await page.getByRole('button',{name:tab,exact:true}).click()
      await fits(page)
    }
    await expect(page.getByText('super_admin',{exact:true})).toBeVisible()
    expect(mock.calls.filter(action=>action==='listCoreAccess')).toHaveLength(1)
    expect(mock.errors).toEqual([])
  })
}
test('a public page reports arrival and keyboard use, not time spent idle', async ({page}) => {
  const mock = await fixture(page)
  const activityCount = () => mock.calls.filter(action => action === 'sessionActivity').length
  await page.clock.install()
  await page.goto('/aboutme')
  await expect.poll(activityCount).toBe(1)
  await page.clock.fastForward(60_000)
  expect(activityCount()).toBe(1)
  await page.keyboard.press('a')
  await expect.poll(activityCount).toBe(2)
  expect(mock.errors).toEqual([])
})

test('login, expiry, access control and logout', async ({page})=>{
  const mock=await fixture(page,'guest')
  await page.goto('/permissions')
  await expect(page.getByText('Accès réservé')).toBeVisible()
  await page.getByRole('button',{name:'Connexion/Inscription',exact:true}).click()
  await page.getByLabel('Pseudo ou e-mail').fill('Demo')
  await page.getByLabel('Mot de passe',{exact:true}).fill('fixture')
  await page.getByRole('dialog').getByRole('button',{name:'Se connecter'}).click()
  await expect(page.getByRole('heading',{name:'Permissions',exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Se déconnecter'}).click()
  await expect(page.getByRole('heading',{name:'Bienvenue sur Shinederu'})).toBeVisible()
  expect(mock.calls).toContain('logout')
  mock.expire()
  await page.goto('/dashboard')
  await expect(page.getByText('Accès réservé')).toBeVisible()
  expect(mock.errors).toEqual([])
})
test('a regular account cannot view the audit trail',async ({page})=>{
  const mock=await fixture(page,'user')
  await page.goto('/permissions')
  await expect(page.getByText('Accès refusé')).toBeVisible()
  expect(mock.calls).not.toContain('listCoreAccess')
})
test('the public HTML includes metadata and text without scripts',()=>{
  expect(readdirSync('dist/img/dashboard')).toContain('Profile.gif')
  for (const route of ['','aboutme','channels','projects','community']){
    const html=readFileSync('dist/'+route+'/index.html','utf8')
    expect(html).toContain('rel="canonical" href="https://shinederu.ch/'+route+'"')
    expect(html.match(/<h1(?:\s|>)/g)).toHaveLength(1)
    expect(html).not.toContain('fonts.googleapis.com')
  }
  expect(readFileSync('dist/permissions/index.html','utf8')).toContain('noindex, follow')
})

test('an invalid announcement response offers a retry instead of an empty list', async ({page}) => {
  await fixture(page, 'guest')
  await page.route('https://api.shinederu.ch/main-site/**', route =>
    route.fulfill({status:200, contentType:'text/html', body:'<html>indisponible</html>'}), {times:1})
  await page.goto('/')
  await page.getByRole('button', {name:'Réessayer'}).click()
  await expect(page.getByText('Aucune annonce à afficher en ce moment.')).toBeVisible()
})

for (const width of [390, 1280]) {
  test('original Hub identity, navigation and illustrations at '+width, async ({ page }) => {
    const mock = await fixture(page, 'guest')
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    const banner = page.locator('header > div').first()
    await expect(banner).toHaveText('Shinederu')
    await expect(banner).toHaveCSS('background-image', /rgb\(106, 17, 203\).*rgb\(37, 117, 252\)/)
    await expect(page.locator('main')).toHaveCSS('background-color', 'rgb(30, 30, 30)')
    const title = page.getByRole('heading', { name: 'Bienvenue sur Shinederu' })
    await expect(title).toHaveCSS('font-family', /Poppins/)
    expect(await page.evaluate(async () => (await document.fonts.load('700 1em Poppins')).length)).toBeGreaterThan(0)
    await expect(page.getByRole('heading', {name: 'Les directs'})).toHaveCSS('border-bottom-color', 'rgb(106, 17, 203)')
    await expect(page.getByRole('heading', {name: 'Les rediffusions'})).toHaveCSS('border-bottom-color', 'rgb(203, 17, 17)')
    await expect(page.getByRole('button', { name: 'Connexion/Inscription' })).toBeVisible()
    if (width < 1024) {
      await page.getByRole('button', { name: 'Ouvrir le menu' }).click()
      await expect(page.getByRole('button', {name: 'Fermer le menu'})).toHaveAttribute('aria-expanded','true')
      await page.keyboard.press('Escape')
      await page.getByRole('button', { name: 'Ouvrir le menu' }).click()
    }
    await page.getByRole('link', { name: 'Projets', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Mes projets' })).toBeVisible()
    await expect(page.locator('main .project-card__image')).toHaveCount(4)
    await expect(page.locator('main .project-card__image').first()).toHaveAttribute('src','/img/dashboard/MelodyQuest.png')
    await fits(page)
    expect(mock.errors).toEqual([])
  })
}

test('the original announcements carousel wraps around and rejects unsafe links', async ({ page }) => {
  await fixture(page, 'guest')
  const announcements = Array.from({length:5}, (_, i) => ({
    id:i + 1, title:'Annonce '+(i+1), message:'Essai', publishedAt:'2026-12-27T09:00:00Z',
    buttonLabel:'Voir', buttonLink: i ? '/projects' : 'javascript:alert(1)',
  }))
  await page.route('https://api.shinederu.ch/main-site/**', r => r.fulfill({json:{ success:true, data:{announcements} }}))
  await page.goto('/')
  await expect(page.locator('main article')).toHaveCount(4)
  await expect(page.locator('main article').first().locator('a')).toHaveCount(0)
  await page.getByRole('button', {name:'Précédent'}).click()
  await expect(page.getByRole('heading', {name:'Annonce 5'})).toBeVisible()
  await page.getByRole('button', {name:'Suivant'}).click()
  await expect(page.getByRole('heading', {name:'Annonce 1'})).toBeVisible()
})
