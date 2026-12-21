import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const base = new URL(process.argv[2] || 'https://ngogiabao4work-coder.github.io/life-sandbox/')
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--enable-gpu']
})

async function play(width, height, mobile) {
  const context = await browser.newContext({
    viewport: {width, height}, isMobile: mobile, hasTouch: mobile
  })
  const page = await context.newPage()
  page.setDefaultTimeout(20000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
  })
  page.on('request', request => {
    if (request.url().startsWith('http') && !request.url().startsWith(base.href))
      errors.push('Outside project: ' + request.url())
  })
  const press = locator => mobile ? locator.tap() : locator.click()
  const go = key => press(page.locator('[data-go="' + key + '"]:visible').first())
  try {
    await page.goto(base.href)
    const canvas = page.locator('#scene canvas').first()
    await canvas.waitFor()
    assert.ok(await canvas.evaluate(el => !!el.getContext('webgl2')))
    await page.evaluate(() => document.fonts.ready)
    assert.ok(await page.evaluate(() => ['#app','#s-side','.s-bar'].every(selector => {
      const el = document.querySelector(selector)
      return el.scrollWidth <= el.clientWidth + 1
    })))
    if(await page.locator('[data-go="angles"]').isVisible())await go('angles')
    await go('town')
    const first = await canvas.screenshot()
    assert.ok(!first.equals(await canvas.screenshot()), '3D scene should animate')
    await go('predict')
    await go('runTrials')
    await page.getByText('Số dư cuối kỳ').first().waitFor()
    await go('close')
    await go('act:team')
    await page.getByText('Bản thử đầu tiên').first().waitFor()
    await page.reload()
    await page.getByText('Bản thử đầu tiên').first().waitFor()
    await go('prev')
    await go('act:work')
    await page.getByText('Một chỗ trống').first().waitFor()
    await go('menu')
    await press(page.locator('a[href="?compare"]'))
    await page.locator('#activities').waitFor()
    await press(page.locator('a[title="Cây cuộc đời"]'))
    await page.getByText('Một chỗ trống').first().waitFor()
    assert.equal(page.url(), base.href)
    for (const query of ['?plan','?advanced']) {
      await page.goto(new URL(query,base).href)
      await page.locator('canvas').first().waitFor()
    }
    assert.deepEqual(errors, [])
    console.log('PASS', base.href, width, height, mobile ? 'touch' : 'mouse')
  } catch (error) {
    console.error(page.url(), errors, (await page.locator('body').innerText()).slice(0,350))
    throw error
  } finally {
    await context.close()
  }
}

try {
  await play(1366,768,false)
  await play(390,844,true)
  await play(360,740,true)
} finally {
  await browser.close()
}
