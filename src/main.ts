import './ui/style.css'
import './ui/mobile.css'
import './ui/voyage.css'
import './ui/simple.css'
import './ui/futures.css'
import './ui/storylife.css'
import './ui/chapters.css'
import './ui/handheld.css'
import {world} from './scene/world.ts'
import {btn,$} from './ui/components.ts'

const advanced=['?advanced','?bench'].includes(location.search)
async function launch(){
  if(advanced)return (await import('./ui/app.ts')).application()
  if(location.search==='?plan')return (await import('./ui/simple.ts')).simple()
  if(location.search==='?compare')return (await import('./ui/futures.ts')).futures()
  return (await import('./ui/storylife.ts')).storylife()
}
const app=await launch()
function status(msg:string){
  $('#graphics').innerHTML=msg?msg+(advanced?' '+btn('schedule','Mở lịch'):''):''
}
try{
  const scene=world($('#scene'),app.dispatch,status)
  app.start(scene)
  if(location.search==='?bench')Object.assign(window,{sceneStats:scene.stats})
}catch{
  status('Không thể mở WebGL.')
  app.start()
}
window.addEventListener('pagehide',e=>{if(!e.persisted)app.dispose()})
