import assert from 'node:assert/strict'
import {starter} from '../src/domain/biography.ts'
import {encounter} from '../src/engine/encounters.ts'
import {begin,advance,automatic} from '../src/engine/lifetime.ts'
import {tree,fresh,decode} from '../src/storage/lifetree.ts'
import {chromium} from 'playwright-core'

const base={...starter(),month:'2026-12'}
let worst={streak:0},runs=0
for(const strategy of ['balance','work','study','build','normal']){
  for(const [age,role,seed] of [[20,0,1789],[16,0,167],[28,1,1789],[45,2,534],[65,3,492],[90,4,998]]){
    const p={...base,age,role,seed}
    let state=begin(p,false),previous='',streak=0
    const seen=new Map()
    for(let i=0;i<120;i++){
      const event=encounter(p,state)
      const move=automatic(p,state,strategy)
      const next=advance(p,state,move)
      const key=JSON.stringify([event.choices,event.who,move,next.place,next.story,next.achievements,next.cash-state.cash])
      streak=previous===key?streak+1:1
      if(streak>worst.streak)worst={strategy,age,role,seed,month:i+1,streak,key}
      previous=key
      seen.set(event.title,(seen.get(event.title)??0)+1)
      assert.ok(Object.values(next.mind).every(value=>value>=0&&value<=100))
      state=next
    }
    if(age===20)console.log(strategy,seen.size,Math.max(...seen.values()))
    runs++
  }
}
console.log(runs,'trajectories',worst)
const older=tree(fresh({...base,age:90}))
for(let i=0;i<240;i++)older.choose('normal')
assert.throws(()=>older.choose('normal'),/110/)
assert.equal(older.l.steps.length,240)
const full=tree(fresh(base))
for(let i=0;i<5000;i++){
  full.l.at=Math.floor(i/2)
  full.choose(i%2?'study':'work')
}
assert.throws(()=>full.choose('normal'),/5.000/)
const replay=tree(decode(JSON.stringify({version:1,current:0,lives:[full.l]})).lives[0])
assert.deepEqual(replay.nodes.at(-1),full.nodes.at(-1))
console.log('110 years, 5000 nodes, replay OK')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-gpu']})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  await page.addInitScript(()=>{
    const proto=WebGL2RenderingContext.prototype
    const counts=window.resources={Buffer:0,Texture:0,Program:0}
    for(const kind in counts)for(const sign of ['create','delete']){
      const key=sign+kind,original=proto[key]
      proto[key]=function(...args){
        const value=original.apply(this,args)
        counts[kind]+=sign==='create'?1:-1
        return value
      }
    }
  })
  await page.goto(process.argv[2]||'http://127.0.0.1:4389/life-sandbox/')
  await page.locator('canvas').first().waitFor()
  await page.locator('[data-go="angles"]').focus()
  await page.keyboard.press('Enter')
  assert.match(await page.locator('dialog [data-go=pause]').innerText(),/Chuyển động/)
  await page.keyboard.press('Escape')
  const stats=await page.evaluate(async()=>{
    const times=[],samples=[]
    const click=key=>document.querySelector('[data-go="'+key+'"]').click()
    for(let i=0;i<25;i++){
      for(const action of ['town','town','camera','camera']){
        const start=performance.now()
        click('angles')
        click(action)
        times.push(performance.now()-start)
        await new Promise(requestAnimationFrame)
      }
      if(i===4||i===14||i===24)samples.push({...window.resources})
    }
    return {samples,p95:times.sort((a,b)=>a-b)[94],canvases:document.querySelectorAll('canvas').length}
  })
  console.log('WebGL resources after warm-up, 10 and 20 cycles, p95 JS ms',stats)
  assert.equal(stats.canvases,1)
  assert.deepEqual(stats.samples[1],stats.samples[2])
}finally{await browser.close()}
