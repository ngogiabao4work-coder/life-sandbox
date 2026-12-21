import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const url=process.argv[2]||'http://127.0.0.1:4389/life-sandbox/'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-gpu']})
const context=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
const page=await context.newPage()
page.setDefaultTimeout(30000)
const errors=[]
page.on('pageerror',error=>errors.push(error.message))
page.on('request',r=>{
  if(r.url().startsWith('http')&&(!r.url().startsWith(url)||r.method()!=='GET'||r.url().includes('Test41')))errors.push(r.url())
})
const field=name=>page.locator('dialog[open] [name="'+name+'"]')
const button=key=>page.locator('[data-go="'+key+'"]:visible').first()
async function tap(key){
  const parent=await page.locator('dialog[open]').count()?'dialog[open] ':''
  await page.locator(parent+'[data-go="'+key+'"]:visible').first().tap()
}
const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
const shot=name=>page.screenshot({path:join(tmpdir(),'sandbox41-'+name+'.png')})
try{
  await page.addInitScript(()=>{
    const proto=WebGL2RenderingContext.prototype
    for(const key of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
      const draw=proto[key]
      proto[key]=function(...args){
        window.lastPaint=[this.canvas.width,this.canvas.height]
        return draw.apply(this,args)
      }
    }
  })
  await page.goto(url)
  await page.waitForSelector('#scene canvas')
  await page.evaluate(()=>document.fonts.ready)
  for(const [width,height,min] of [[320,568,1],[360,740,2],[375,667,1],[390,844,3],[430,932,3],[844,390,1],[740,360,1],[1366,768,1]]){
    await page.setViewportSize({width,height})
    await settle()
    const layout=await page.evaluate(()=>{
      const box=e=>e.getBoundingClientRect()
      const nav=box(document.querySelector('.nav41'))
      const bottom=nav.y>innerHeight/2?nav.y:innerHeight
      const choices=[...document.querySelectorAll('.s-choice')].map(e=>Math.ceil(box(e).bottom))
      const small=[...document.querySelectorAll('#app button')].filter(e=>box(e).width&&(box(e).width<43.99||box(e).height<43.99))
      return {choices,bottom,small:small.map(e=>[e.dataset.go,box(e).width,box(e).height]),label:document.querySelector('[data-go=new]').innerText,
        overflow:['#app','#s-side','.s-bar'].some(k=>{const el=document.querySelector(k);return el.scrollWidth>el.clientWidth+1})}
    })
    console.log(width,height,JSON.stringify(layout))
    await shot(width)
    assert.equal(layout.overflow,false)
    assert.match(layout.label,/Tạo cuộc đời/)
    if(layout.small.length)errors.push(layout.small)
    assert.ok(layout.choices[min-1]<=layout.bottom)
  }
  await page.setViewportSize({width:360,height:740})
  await settle()
  await tap('menu')
  await context.setOffline(true)
  await page.locator('dialog a[href="?plan"]').tap()
  assert.match(await page.locator('#problem').innerText(),/ngoại tuyến/)
  await context.setOffline(false)
  await tap('close')
  const box=await button('act:team').boundingBox()
  await page.touchscreen.tap(box.x+3,box.y+box.height/2)
  await button('prev').waitFor()
  await tap('weekly')
  await field('task').fill('Test41 · Thử phác thảo trong 30 phút')
  await tap('close')
  await tap('weekly')
  assert.match(await field('task').inputValue(),/Test41/)
  await page.locator('#weekGoal .primary').tap()
  await tap('prev')
  await tap('act:work')
  await tap('compareNow')
  await tap('swap')
  await tap('twins')
  assert.equal(await page.locator('.v-voice').count(),2)
  await tap('return')
  await tap('tree')
  assert.ok((await button('pin').boundingBox()).y<650)
  await tap('close')
  await page.reload()
  await button('compareNow').waitFor()
  await tap('weekly')
  await page.getByText(/Test41/).first().waitFor()
  await tap('close')
  await tap('new')
  await tap('sample:1')
  await tap('parse')
  assert.equal(await field('status').inputValue(),'3')
  await field('name').fill('Test41 Nguyễn Thị Khánh Huyền')
  await page.setViewportSize({width:740,height:360})
  await settle()
  assert.ok(await page.locator('#scene canvas').first().evaluate(canvas=>
    canvas.width===window.lastPaint[0]&&canvas.height===window.lastPaint[1]
  ),'resize must repaint the paused 3D scene behind the sheet')
  await tap('close')
  await page.setViewportSize({width:360,height:740})
  await tap('new')
  assert.equal(await field('name').inputValue(),'Test41 Nguyễn Thị Khánh Huyền')
  await page.locator('#createBio .primary').tap()
  await tap('predict')
  await tap('runTrials')
  assert.match(await page.locator('#problem').innerText(),/cùng giả định/)
  await field('control').check()
  await field('horizon').selectOption('2')
  await page.evaluate(()=>{
    document.querySelector('[data-go=runTrials]').click()
    document.querySelector('[data-go=cancelTrials]').click()
  })
  await field('horizon').selectOption('0')
  await tap('runTrials')
  await page.getByText('Sau 3 tháng',{exact:true}).waitFor()
  assert.match(await page.locator('#forecast').innerText(),/bằng ở 200 cặp/)
  await field('fixed').check()
  assert.equal(await page.locator('#forecast').innerText(),'')
  await tap('clone')
  for(const [i,income,costs,fee] of [[0,12,9,0],[1,13,8,8]]){
    await page.locator('#terms'+i).tap()
    for(const [key,value] of Object.entries({income,costs,fee}))await field('opt'+i+key).fill(String(value))
    await field('opt'+i+'fixed').check()
  }
  assert.equal(await page.locator('#equalDraft').isVisible(),false)
  await page.locator('#createBio .primary').tap()
  await tap('predict')
  await field('fixed').check()
  await tap('runTrials')
  await page.getByText('Sau 12 tháng',{exact:true}).waitFor()
  const report=await page.locator('#forecast').innerText()
  assert.match(report,/51\.000\.000/)
  assert.match(report,/67\.000\.000/)
  await tap('close')
  await tap('act:pathB')
  await page.reload()
  await button('prev').waitFor()
  const canvas=page.locator('#scene canvas').first()
  const gl=await canvas.evaluateHandle(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context'))
  await gl.evaluate(ext=>ext.loseContext())
  await page.locator('#graphics').getByText(/khôi phục/).waitFor()
  await tap('prev')
  await button('act:pathA').waitFor()
  await gl.evaluate(ext=>ext.restoreContext())
  await page.waitForFunction(()=>!document.querySelector('#graphics').textContent)
  await settle()
  const second=await context.newPage()
  await second.goto(url)
  await second.locator('[data-go="act:pathA"]').waitFor()
  await tap('act:pathB')
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('life-sandbox.biographies.v1')).lives.at(-1).at===1)
  await second.locator('[data-go="act:pathA"]').tap()
  await second.locator('#s-warning').getByText(/cửa sổ khác/).waitFor()
  await second.close()
  await page.reload()
  await button('prev').waitFor()
  assert.deepEqual(errors,[])
  console.log('Touch, rewind, twins, draft, reload, control, cancellation, fixed budget, privacy OK',browser.version())
}finally{await browser.close()}
