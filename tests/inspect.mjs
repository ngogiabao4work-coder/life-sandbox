import {setup} from './browser.mjs'
import assert from 'node:assert/strict'
const {page,address,close,shot}=await setup(4282)
const go=a=>page.locator('[data-go="'+a+'"]').first().click()
const sizes=[[1366,768],[1920,1080],[1280,720],[1024,768],[820,980],[390,844],[360,740],[844,390]]
try{
  await page.goto(address+'/?bench')
  await page.waitForFunction(()=>window.sceneStats?.().calls>0)
  await page.evaluate(()=>document.fonts.ready)
  await go('play')
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    await shot('view-'+width)
    const state=await page.evaluate(()=>{
      const el=s=>document.querySelector(s)
      const elements=['#info','header','#stage','footer']
      const dims=elements.map(s=>{
        const v=el(s)
        return [s,v.scrollWidth-v.clientWidth,v.scrollHeight-v.clientHeight]
      })
      return {dims,canvas:el('#scene').clientHeight,actions:el('.commit').getBoundingClientRect().bottom}
    })
    console.log(width,JSON.stringify(state))
    assert.ok(state.canvas>135)
    for(const [selector,x,y] of state.dims){
      assert.equal(x,0,'Tràn ngang '+selector+' ở '+width)
      assert.equal(y,0,'Tràn dọc '+selector+' ở '+width)
    }
  }
  await page.setViewportSize({width:1366,height:768})
  for(const name of ['follow','desk']){
    await go('camera')
    await shot(name)
  }
  await go('home')
  await go('schedule')
  await shot('weekView')
  await go('close')
  await go('time')
  await page.locator('[name=date]').fill('2027-03-06T10:00')
  await page.locator('form#time button.primary').click()
  await shot('daytime')
  await go('edit')
  await shot('editor')
}finally{await close()}
