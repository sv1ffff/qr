import { chromium } from 'playwright'
const base = 'https://qr-cqd.pages.dev/'
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
const p = await ctx.newPage()
const errors = []
p.on('pageerror', (e) => errors.push(String(e)))
await p.goto(base, { waitUntil: 'networkidle' })
await p.waitForSelector('img[src^="data:image/png"]', { timeout: 15000 })
const src = await p.locator('img[src^="data:image/png"]').getAttribute('src')
const b64 = src.split(',')[1]
const head = Buffer.from(b64.slice(0, 8), 'base64').toString('hex')
console.log('png bytes:', Buffer.from(b64, 'base64').length, 'isPNG:', head.startsWith('89504e47'))

const [dl] = await Promise.all([
  p.waitForEvent('download', { timeout: 10000 }),
  p.getByRole('link', { name: 'Download PNG' }).click()
])
console.log('download name:', dl.suggestedFilename())

await p.getByRole('button', { name: 'Wi-Fi' }).click()
await p.getByLabel('Network name').fill('Cafe Guest')
await p.getByLabel('Password').fill('espresso2026')
await p.waitForTimeout(900)
const wifiSrc = await p.locator('img[src^="data:image/png"]').getAttribute('src')
const payload = await p.locator('img[src^="data:image/png"]').getAttribute('alt')
console.log('wifi payload:', payload, 'changed:', wifiSrc !== src)
console.log('errors:', errors)
await ctx.close()
await b.close()
