import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
export async function setup(port=4279){
  const exe=process.env.LIFE_EXE
  const child=spawn(exe||process.execPath,exe?[]:['server.mjs'],{windowsHide:true,env:{...process.env,LIFE_PORT:String(port),LIFE_NO_OPEN:'1'}})
  await Promise.race([once(child.stdout,'data'),once(child,'exit').then(()=>{throw Error('Khởi động lỗi')})])
  const address='http://127.0.0.1:'+port
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--enable-gpu','--no-first-run']})
  const context=await browser.newContext({viewport:{width:1366,height:768}})
  const errors=[]
  await context.route('**/*',route=>{
    if(route.request().url().startsWith(address+'/'))return route.continue()
    errors.push('external request')
    return route.abort()
  })
  const page=await context.newPage()
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,400))})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,500))}})
  mkdirSync('evidence',{recursive:true})
  async function close(){
    await browser.close()
    child.kill()
    assert.deepEqual(errors,[])
  }
  const shot=async name=>{await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));await page.screenshot({path:'evidence/'+name+'.png',animations:'disabled'})}
  return {page,address,context,close,shot,browser}
}
