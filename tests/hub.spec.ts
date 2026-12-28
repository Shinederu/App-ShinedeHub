import { test, expect, type Page } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'

const account = { id: 1, username: 'UtilisateurTest', email: 'demo@example.invalid', role: 'admin', is_admin: true, project_roles: {}, project_access: { is_global_admin: true, roles: {} } }
const project = { id: 1, code:'core', name:'ShinedeCore',is_active:true,description:'D'.repeat(240) }
const role = { id:1, project_id:1, label:'Super admin', role_key:'super_admin', is_active:true, permission_ids:[] }
async function fixture(page:Page, initial='admin', count=1, profileDelay?: Promise<void>) {
  let state = initial
  const calls:string[] = []
  const errors:string[] = []
  page.on('pageerror',error=>errors.push(error.message))
  await page.context().route('**/*',async route=>{
    const url = new URL(route.request().url())
    if (url.origin==='http://127.0.0.1:43761') return route.continue()
    if (url.hostname!=='api.shinederu.ch') return route.abort()
    const body = route.request().postDataJSON() as Record<string,unknown>|null
    const action = String(url.searchParams.get('action') ?? body?.action)
    calls.push(action)
    if (action === 'me' && profileDelay) await profileDelay
    if (action==='sessionActivity') return route.fulfill({json:{success:true,data:{active:state!=='guest'}}})
    if (action==='logout' || action==='logoutAll') state = 'guest'
    if (action==='login') {
      state = 'admin'
      return route.fulfill({json:{success:true}})
    }
    if (['me','listUsers','listCoreAccess','listCoreAccessHistory','listAnnouncements'].includes(action) && state==='guest') {
      return route.fulfill({status:401,json:{success:false,error:'Session expirée'}})
    }
    const user = state==='admin' ? account : {...account,role:'user',is_admin:false,project_access:{}}
    if (action === 'listUsers') {
      expect(route.request().method()).toBe('POST')
      expect(url.search).toBe('')
      const offset = Number(body?.offset)
      const limit = Number(body?.limit)
      const search = String(body?.search)
      const directory = Array.from({length:count}, (_, i) => ({
        ...account, id:i + 1, username:'Compte' + (i + 1), email_verified:true, is_banned:i === count - 1,
      }))
      const matches = directory.filter(item => (!search || '#' + item.id === search)
        && (body?.filter !== 'blocked' || item.is_banned))
      return route.fulfill({json:{success:true, data:{
        users:matches.slice(offset, offset + limit), total:matches.length, offset, limit,
        stats:{total:count, verified:count, admins:count, blocked:1, latest:directory[0]},
      }}})
    }
    if (action === 'listCoreAccess') expect(url.searchParams.get('compact')).toBe('1')
    const data = {
      user, users:[user],projects:[{...project, created_at:"2026-12-28"}],roles:[role],permissions:[],announcements:[],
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
for (const width of [390, 1280]) {
  test('internal navigation keeps the document and the signed-in header at ' + width, async ({page}) => {
    const mock = await fixture(page)
    await page.setViewportSize({width, height:844})
    await page.goto('/aboutme')
    const header = page.locator('header')
    const greeting = header.getByRole('link', {name:/UtilisateurTest/})
    const dashboard = header.getByRole('link', {name:'Dashboard', exact:true})
    const logout = header.getByRole('button', {name:'Se déconnecter', exact:true})
    await expect(greeting).toBeVisible()
    // Keep the actual controls so a replacement header with identical text also fails.
    const original = await header.evaluateHandle(element =>
      Array.from(element.querySelectorAll('a[href="/dashboard"], button')))
    const started = await page.evaluate(() => performance.timeOrigin)

    async function checkView(path:string, title:string, heading:string) {
      await expect(page).toHaveURL(path)
      await expect(page).toHaveTitle(title + ' — Shinederu')
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://shinederu.ch' + path)
      await expect(page.getByRole('heading', {name:heading, level:1, exact:true})).toBeVisible()
      expect(await page.evaluate(() => performance.timeOrigin)).toBe(started)
      expect(await original.evaluate(controls => controls.every(control => control.isConnected))).toBe(true)
      await expect(greeting).toBeVisible()
      await expect(dashboard).toBeVisible()
      await expect(logout).toBeVisible()
      await expect(header.getByRole('button', {name:'Connexion/Inscription'})).toBeHidden()
    }

    const menu = header.getByRole('button', {name:'Ouvrir le menu'})
    if (width < 1024) await menu.click()
    await header.getByRole('link', {name:'Projets', exact:true}).click()
    await checkView('/projects', 'Projets', 'Mes projets')
    if (width < 1024) await expect(menu).toHaveAttribute('aria-expanded', 'false')
    await dashboard.click()
    await checkView('/dashboard', 'Tableau de bord', 'Tableau de bord')
    await page.getByRole('main').getByRole('link', {name:/^Profil/}).click()
    await checkView('/profile', 'Mon profil', 'Profil de UtilisateurTest')
    await page.goBack()
    await checkView('/dashboard', 'Tableau de bord', 'Tableau de bord')
    await page.goForward()
    await checkView('/profile', 'Mon profil', 'Profil de UtilisateurTest')
    expect(mock.calls.filter(action => action === 'me')).toHaveLength(1)
    expect(mock.errors).toEqual([])
  })
}

test('a pending initial profile never presents the guest login button to a signed-in account', async ({page}) => {
  let release!: () => void
  const pending = new Promise<void>(resolve => { release = resolve })
  const mock = await fixture(page, 'admin', 1, pending)
  const requested = page.waitForRequest('**/auth/index.php?action=me')
  const login = page.getByRole('button', {name:'Connexion/Inscription'})
  try {
    await page.goto('/projects')
    await requested
    await expect(page.getByRole('heading', {name:'Mes projets'})).toBeVisible()
    await page.getByRole('link', {name:'Accueil', exact:true}).click()
    await expect(page.getByRole('heading', {name:'Bienvenue sur Shinederu'})).toBeVisible()
    await expect(page.getByText('Aucune annonce à afficher en ce moment.')).toBeVisible()
    await expect(login).toBeHidden()
  } finally {
    release()
  }
  await expect(page.getByRole('link', {name:/UtilisateurTest/})).toBeVisible()
  await expect(login).toBeHidden()
  expect(mock.calls.filter(action => action === 'me')).toHaveLength(1)
})

test('menu navigation updates the active link, metadata, focus and only the current page', async ({page}) => {
  const mock = await fixture(page)
  await page.goto('/dashboard')
  const start = await page.evaluate(() => performance.timeOrigin)
  await page.getByRole('link', {name:/^Utilisateurs/}).click()
  await expect(page.getByRole('columnheader',{name:'Utilisateur'})).toBeVisible()
  await page.getByRole('main').getByRole('link',{name:'Permissions'}).click()
  await expect(page.getByRole('heading',{name:'Permissions', exact:true})).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex, follow')
  const home = page.getByRole('link', {name:'Accueil', exact:true})
  await home.focus()
  await home.press('Enter')
  await expect(home).toHaveAttribute('aria-current','page')
  await expect(page.getByRole('main')).toBeFocused()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','index, follow')
  await expect(page.getByText('Aucune annonce à afficher en ce moment.')).toBeVisible()
  await expect(page.getByRole('columnheader',{name:'Utilisateur'})).toHaveCount(0)
  const historyLength = await page.evaluate(()=>history.length)
  await home.click()
  expect(await page.evaluate(()=>history.length)).toBe(historyLength)
  expect(await page.evaluate(()=>performance.timeOrigin)).toBe(start)
  expect(mock.calls.filter(a=>a==='me')).toHaveLength(1)
  expect(mock.calls.filter(a=>a==='listPublicAnnouncements')).toHaveLength(1)
  expect(mock.errors).toEqual([])
})

test('forgotten password closes the login dialog without reloading the page', async ({page}) => {
  const mock = await fixture(page, 'guest')
  await page.goto('/projects')
  await page.getByRole('button', {name:'Connexion/Inscription'}).click()
  const started = await page.evaluate(() => performance.timeOrigin)
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('link', {name:'Mot de passe oublié'}).click()
  await expect(page).toHaveURL('/resetPassword')
  await expect(page).toHaveTitle('Réinitialiser le mot de passe — Shinederu')
  await expect(dialog).toBeHidden()
  await expect(page.getByLabel('Adresse Email')).toBeEditable()
  await page.goBack()
  await expect(page.getByRole('heading', {name:'Mes projets'})).toBeVisible()
  await expect(dialog).toBeHidden()
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(started)
  expect(mock.calls.filter(action => action === 'me')).toHaveLength(1)
  expect(mock.errors).toEqual([])
})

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
async function signIn(page: Page) {
  await page.getByRole('button', {name:'Connexion/Inscription'}).click()
  const modal = page.getByRole('dialog')
  await modal.getByLabel('Pseudo ou e-mail').fill('Demo')
  await modal.getByLabel('Mot de passe', {exact:true}).fill('fixture')
  await modal.getByRole('button', {name:'Se connecter'}).click()
  await expect(modal).toHaveCount(0)
}

for (const directory of [true, false]) {
  const view = directory ? '/users' : '/permissions'
  test('reconnecting reloads ' + view + ' exactly once after a denied request', async ({page}) => {
    const mock = await fixture(page, 'admin', 16)
    await page.goto(view)
    const content = directory ? page.locator('tbody tr') : page.getByText('ShinedeCore', {exact:true})
    await expect(content).toHaveCount(directory ? 16 : 1)
    mock.expire()
    await page.getByRole('button', {name:directory ? 'Recharger' : 'Historique'}).click()
    await expect(page.getByText('Accès réservé')).toBeVisible()
    await expect(content).toHaveCount(0)
    mock.calls.length = 0
    await signIn(page)
    await expect(content).toHaveCount(directory ? 16 : 1)
    expect(mock.calls.filter(action => action !== 'sessionActivity')).toEqual([
      'login','me',directory ? 'listUsers' : 'listCoreAccess',
    ])
    expect(mock.errors).toEqual([])
  })
}

test('logout in a second tab removes the visible directory in the first', async ({page, context}) => {
  const mock = await fixture(page, 'admin', 16)
  await page.goto('/users')
  await expect(page.locator('tbody tr')).toHaveCount(16)
  const second = await context.newPage()
  await second.goto('/dashboard')
  await second.getByRole('button', {name:'Se déconnecter'}).click()
  await expect(page.getByText('Accès réservé')).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(0)
  expect(mock.calls.filter(action => action === 'listUsers')).toHaveLength(1)
  expect(mock.errors).toEqual([])
})

test('an inactive session hides a private page even without another business request', async ({page}) => {
  const mock = await fixture(page)
  await page.clock.install()
  await page.goto('/users')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await page.clock.fastForward(60_000)
  mock.expire()
  await page.keyboard.press('a')
  await expect(page.getByText('Accès réservé')).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(0)
  expect(mock.calls.filter(action => action === 'me')).toHaveLength(1)
})

test('a restored page rechecks the account without renewing its deadline', async ({page}) => {
  const mock = await fixture(page)
  await page.goto('/dashboard')
  await expect(page.getByText('Tableau de bord', {exact:true})).toBeVisible()
  mock.expire()
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true})))
  await expect(page.getByText('Accès réservé')).toBeVisible()
  expect(mock.calls.filter(action => action === 'sessionActivity')).toHaveLength(1)
  expect(mock.calls.filter(action => action === 'me')).toHaveLength(2)
})

for (const status of [503, 0]) {
  test('profile outage offers retry and keeps private content hidden, status ' + status, async ({page}) => {
    await fixture(page)
    await page.route('**/auth/index.php?action=me', route => status
      ? route.fulfill({status, json:{success:false, error:'Test'}}) : route.abort(), {times:1})
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', {name:'Service indisponible'})).toBeVisible()
    await expect(page.getByText('Accès réservé')).toHaveCount(0)
    await expect(page.getByText('Tableau de bord', {exact:true})).toHaveCount(0)
    await page.getByRole('button', {name:'Réessayer'}).click()
    await expect(page.getByText('Tableau de bord', {exact:true})).toBeVisible()
  })
}

for (const status of [401, 403]) {
  test('announcement read respects a ' + status + ' from the separate Hub API', async ({page}) => {
    await fixture(page)
    await page.route('https://api.shinederu.ch/main-site/**', route =>
      route.fulfill({status, json:{success:false, error:'Test'}}))
    await page.goto('/announcements')
    await expect(page.getByText(status === 401 ? 'Accès réservé' : 'Accès refusé')).toBeVisible()
    await expect(page.getByText('Gestion des annonces', {exact:true})).toHaveCount(0)
  })
}

test('directory searches and filters beyond the first 50 accounts', async ({page}) => {
  await fixture(page, 'admin', 105)
  await page.goto('/users')
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(50)
  await page.getByRole('button', {name:'Suivant'}).click()
  await expect(rows.first()).toContainText('Compte51')
  await page.getByLabel('Rechercher').fill('#102')
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('Compte102')
  await page.getByLabel('Rechercher').fill('')
  await page.getByRole('button', {name:'Bloqués',exact:true}).click()
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('Compte105')
})

test('changing an email requires the current password and clears it on failure', async ({page}) => {
  await fixture(page)
  await page.goto('/profile')
  const change = page.getByRole('button', {name:'Demander le changement'})
  const password = page.getByLabel('Mot de passe actuel')
  await page.getByLabel('Nouvelle adresse email').fill('new@example.invalid')
  await page.getByLabel("Confirmer l'adresse").fill('new@example.invalid')
  await expect(password).toHaveAttribute('autocomplete', 'current-password')
  await change.click()
  await expect(password).toBeFocused()
  await password.fill('fixture')
  await page.route('**/auth/index.php', route => {
    const req = route.request()
    if (req.method() !== 'PUT') return route.fallback()
    expect(req.postDataJSON()).toEqual({
      action:'requestEmailUpdate', email:'new@example.invalid', emailConfirm:'new@example.invalid', password:'fixture',
    })
    return route.fulfill({status:403, json:{success:false, error:'Confirmation refusée'}})
  }, {times:1})
  await change.click()
  await expect(page.getByRole('alert')).toContainText('Confirmation refusée')
  await expect(password).toHaveValue('')
  await expect(page.getByText('Profil de UtilisateurTest')).toBeVisible()
})

test('registration and recovery use separate fields and clear the password', async ({page}) => {
  const mock = await fixture(page, 'guest')
  await page.goto('/dashboard')
  await page.getByRole('button', {name:'Connexion/Inscription'}).click()
  const form = page.getByRole('form', {name:'Inscription',exact:true})
  await expect(form).toHaveAttribute('method', 'post')
  await form.getByLabel('Pseudo').fill('Demo')
  await form.getByLabel('E-mail').fill('demo@example.invalid')
  const password = form.getByLabel('Mot de passe d’inscription')
  const confirm = form.getByLabel('Confirmer le mot de passe')
  await password.fill('demo-only')
  await confirm.fill('demo-only')
  await form.getByRole('button', {name:"S'inscrire"}).click()
  await expect(page.getByRole('dialog')).toContainText('Vérifie ta boîte')
  await expect(password).toHaveValue('')
  await expect(confirm).toHaveValue('')
  await page.getByRole('link', {name:'Mot de passe oublié'}).click()
  await page.getByLabel('Adresse Email').fill('demo@example.invalid')
  await page.getByRole('button', {name:'Envoyer'}).click()
  await expect(page.getByText('Si un compte existe', {exact:false})).toBeVisible()
  await page.goto('/newPassword?token=local-test')
  await page.getByLabel('Nouveau mot de passe').fill('demo-only')
  await page.getByLabel('Confirmer le mot de passe').fill('demo-only')
  expect(new URL(page.url()).search).toBe('')
  await page.getByRole('button', {name:'Valider'}).click()
  await expect(page.getByRole('link', {name:'Retour à l’accueil'})).toBeVisible()
  expect(mock.calls.filter(action => !['sessionActivity','me'].includes(action)))
    .toEqual(['register', 'requestPasswordReset', 'resetPassword'])
  expect(mock.errors).toEqual([])
})

test('a project update only sends editable fields', async ({page}) => {
  const mock = await fixture(page)
  await page.goto('/permissions')
  await expect(page.getByLabel('Nom', {exact:true})).toHaveValue(project.name)
  await page.getByLabel('Nom', {exact:true}).fill('Projet')
  const update = page.waitForRequest(req => req.method() === 'PUT')
  await page.getByRole('button', {name:'Enregistrer',exact:true}).click()
  expect((await update).postDataJSON()).toEqual({action:'saveCoreProject', ...project, name:'Projet'})
  await expect(page.getByText('Modification enregistrée.')).toBeVisible()
  expect(mock.calls.filter(action => action === 'listCoreAccess')).toHaveLength(2)
})

test('a refused announcement write closes the editor and allows rechecking access', async ({page}) => {
  await fixture(page)
  await page.goto('/announcements')
  await page.getByLabel('Titre', {exact:true}).fill('Test')
  await page.getByLabel('Texte', {exact:true}).fill('Test')
  await page.route('https://api.shinederu.ch/main-site/**', route =>
    route.fulfill({status:403, json:{success:false,error:'Test'}}), {times:1})
  await page.getByRole('button', {name:'Créer'}).click()
  await expect(page.getByText('Accès refusé')).toBeVisible()
  await expect(page.getByLabel('Titre', {exact:true})).toHaveCount(0)
  await page.getByRole('button', {name:'Vérifier mes droits'}).click()
  await expect(page.getByLabel('Titre', {exact:true})).toHaveValue('')
})

test('a failed global logout hides the profile and allows an explicit retry', async ({page}) => {
  const mock = await fixture(page)
  await page.goto('/profile')
  await page.getByRole('button', {name:'Se déconnecter de tous les appareils'}).click()
  await page.route('**/auth/index.php', route =>
    route.fulfill({status:503, json:{success:false,error:'Test'}}), {times:1})
  await page.getByRole('dialog').getByRole('button', {name:'Oui'}).click()
  await expect(page.getByRole('alert')).toContainText('Déconnexion non confirmée')
  await expect(page.getByText('Profil de UtilisateurTest')).toHaveCount(0)
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true})))
  await page.getByRole('button', {name:'Réessayer sur tous les appareils'}).click()
  await expect(page.getByRole('heading', {name:'Bienvenue sur Shinederu'})).toBeVisible()
  await expect(page.getByRole('button', {name:'Connexion/Inscription'})).toBeEnabled()
  expect(mock.calls.filter(action => action === 'logoutAll')).toHaveLength(1)
  expect(mock.calls.filter(action => action === 'me')).toHaveLength(2)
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
  await page.route('https://api.shinederu.ch/main-site/**', r => {
    const query = new URL(r.request().url()).searchParams
    expect(query.get('limit')).toBe('4')
    const first = Number(query.get('offset'))
    return r.fulfill({json:{ success:true, data:{announcements: announcements.slice(first, first + 4), total:5} }})
  })
  await page.goto('/')
  await expect(page.locator('main article')).toHaveCount(4)
  await expect(page.locator('main article').first().locator('a')).toHaveCount(0)
  await page.getByRole('button', {name:'Précédent'}).click()
  await expect(page.getByRole('heading', {name:'Annonce 5'})).toBeVisible()
  await page.getByRole('button', {name:'Suivant'}).click()
  await expect(page.getByRole('heading', {name:'Annonce 1'})).toBeVisible()
})
