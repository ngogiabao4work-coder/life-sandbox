import {setup} from './browser.mjs'
import {writeFileSync} from 'node:fs'
import {example,saturday} from '../src/domain/sample.ts'
import {solve} from '../src/engine/solver.ts'
import {trial,experiment} from '../src/engine/monteCarlo.ts'
import {preset} from '../src/engine/cashflow.ts'
import {cpus,totalmem,release} from 'node:os'
function stats(list){
  const sorted=list.slice().sort((a,b)=>a-b)
  const pick=f=>+sorted[Math.ceil(sorted.length*f)-1].toFixed(3)
  return {n:list.length,median:pick(.5),p95:pick(.95),worst:pick(1)}
}
function measure(f,n=30){
  return stats(Array.from({length:n},()=>{const a=performance.now();f();return performance.now()-a}))
}
const p=example(),c=solve(p).options[0],d=trial(c)
const params={plans:[c,solve(p).options.at(-1)],seed:2027,prob:.2,count:10000,event:saturday(p),repair:false,
  budgets:[preset('school'),preset('school',true)],horizon:15,variation:.1}
const output={model:'1.0.0',node:process.version,os:release(),cpu:cpus()[0].model,ram:totalmem(),
  solveMs:measure(()=>solve(p)),repairMs:measure(()=>solve(d.p)),mc15yearsMs:measure(()=>experiment(params)),frames:[]}
const {page,address,close,browser,context}=await setup(4280)
try{
  output.chrome=browser.version()
  const launch=[]
  for(let i=0;i<31;i++){
    const start=performance.now()
    await page.goto(address+'/?bench')
    await page.waitForFunction(()=>window.sceneStats?.().calls>0)
    launch.push(performance.now()-start)
  }
  output.coldMs=launch.shift()
  output.warmMs=stats(launch)
  output.renderer=await page.evaluate(()=>{
    const gl=document.querySelector('canvas').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  const session=await context.newCDPSession(page)
  await session.send('Performance.enable')
  async function snapshot(){
    await session.send('HeapProfiler.collectGarbage')
    const {metrics}=await session.send('Performance.getMetrics')
    return {heap:metrics.find(m=>m.name==='JSHeapUsedSize').value,cpuSeconds:metrics.find(m=>m.name==='TaskDuration').value,
      ...await page.evaluate(()=>window.sceneStats())}
  }
  for(const width of [1366,1920])for(const scale of [1,1.25,1.5]){
    await session.send('Emulation.setDeviceMetricsOverride',{width,height:width===1366?768:1080,deviceScaleFactor:scale,mobile:false})
    for(const eco of [false,true]){
      const list=await page.evaluate(async eco=>{
        const click=a=>document.querySelector('[data-go="'+a+'"]').click()
        click('settings')
        document.querySelector('[name=eco]').checked=eco
        document.querySelector('form#settings').requestSubmit()
        click('play')
        const values=[]
        let previous=0
        for(let i=0;i<38;i++){
          const now=await new Promise(requestAnimationFrame)
          if(i>=8)values.push(now-previous)
          previous=now
        }
        click('play')
        return values
      },eco)
      output.frames.push({width,scale,eco,...stats(list)})
    }
  }
  const run=async n=>page.evaluate(async n=>{
    const click=a=>document.querySelector('[data-go="'+a+'"]').click()
    for(let i=0;i<n;i++){
      click('pick:'+(i%2?'A':'B'))
      await new Promise(requestAnimationFrame)
    }
  },n)
  await run(36)
  output.before=await snapshot()
  await run(100)
  output.after=await snapshot()
  const edits=await page.evaluate(async()=>{
    const click=a=>document.querySelector('[data-go="'+a+'"]').click()
    const list=[]
    for(let i=0;i<30;i++){
      click('schedule')
      const before=performance.now()
      document.querySelector('article [data-go^="shift:"]').click()
      if(!document.querySelector('#info').textContent.includes('2.250.000'))throw Error('Edit failed')
      list.push(performance.now()-before)
      click('undo')
      await new Promise(requestAnimationFrame)
    }
    return list
  })
  output.editHudMs=stats(edits)
  output.cancelMs=stats(await page.evaluate(()=>Array.from({length:30},()=>{
    const click=a=>document.querySelector('[data-go="'+a+'"]').click()
    click('toolbox');click('risk');click('five')
    const start=performance.now()
    click('cancel')
    return performance.now()-start
  })))
  writeFileSync('evidence/bench.json',JSON.stringify(output,null,2))
  console.log(JSON.stringify(output))
}finally{await close()}
