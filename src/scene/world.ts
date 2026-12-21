import * as T from 'three'
import {kit,group} from './shapes.ts'
import {neighborhood,outing} from './neighborhood.ts'
import {pierCafe} from './pierCafe.ts'
import type {Snapshot} from './lifePose.ts'
import {character} from './character.ts'
import {room} from './room.ts'
import {street} from './street.ts'
import {lagoon} from './lagoon.ts'
import {camera} from './cameras.ts'
import {atTime,type Plan} from '../engine/schedule.ts'
import {local} from '../domain/calendar.ts'

import {movement,climate} from './routine.ts'
import {showers} from './harbor.ts'
import {promenade} from './promenade.ts'
export {movement} from './routine.ts'

export function world(host:HTMLElement,open:((name:string)=>void)|null,failure:(reason:string)=>void){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
  const canvas=renderer.domElement
  host.append(canvas)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),k=kit(),root=group(scene)
  const home=room(root,k),shop=street(root,k),actor=character(root,kit())
  const cafe=host.classList.contains('biography')?pierCafe(root,k):null
  let town:ReturnType<typeof neighborhood>|undefined
  const ocean=lagoon(root,k),rain=showers(root),pier=promenade(root,k)
  const dayColor=new T.Color('#fff4db'),duskColor=new T.Color('#ffb379'),nightColor=new T.Color('#7da8f9')
  const warm=new T.Color('#fff6df'),cool=new T.Color('#94a2f0')
  const hemi=new T.HemisphereLight(0xfffdf3,0xffe2dc,1.74)
  const key=new T.DirectionalLight(0xfff2d9,2.16)
  key.position.set(3,8,4)
  key.castShadow=true
  const shadowSize=host.clientWidth<600?768:1536
  key.shadow.mapSize.set(shadowSize,shadowSize)
  key.shadow.radius=3
  Object.assign(key.shadow.camera,{left:-9,right:9,bottom:-7,top:7,near:.3,far:24})
  key.shadow.normalBias=.024
  key.shadow.bias=-.0003
  const rim=new T.DirectionalLight(0xa8baff,1.066)
  rim.position.set(-4,3,-7)
  scene.add(hemi,key,rim)
  const view=camera()
  let width=0,height=0,dirty=true,angle=.647,zoom=1,lastMinute=-1,minute=0
  let footer=0,top=0
  const comparison=host.classList.contains('parallel')
  const transport=document.querySelector('footer')
  const film=document.querySelector<HTMLElement>('#film')
  let oldPlan:Plan|undefined,lastWeek=-1,slow=0,lost=false,marks=''
  const settings={mode:0,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,eco:false,outfit:0,weather:0}
  let previous:Snapshot|undefined
  let previousTime=0
  function resize(){
    width=host.clientWidth;height=host.clientHeight
    footer=transport?.offsetHeight?height-transport.offsetTop:film?.offsetHeight?height-film.offsetTop:0
    top=cafe&&width<400&&height<200?23:comparison||cafe?0:width<650?Math.min(66,height*.13):0
    renderer.setPixelRatio(settings.eco?.83:Math.min(width<600?1.35:1.55,devicePixelRatio))
    renderer.setSize(width,height)
    dirty=true
    // Resizing clears the drawing buffer even while a modal has paused animation.
    if(previous&&!document.hidden)show(previous,previousTime)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  if(transport)observer.observe(transport)
  if(film)observer.observe(film)
  resize()
  function draw(r:Plan,t:number,w:number,force:boolean){
    const m=Math.floor(t)
    if(m!==lastMinute||oldPlan!==r){
      if(m!==lastMinute||oldPlan?.p.zone!==r.p.zone){
        const d=local(t,r.p.zone)
        minute=d.hour*60+d.minute
      }
      const week=Math.max(0,Math.min(r.p.weeks-1,r.weeks.findLastIndex(v=>v<=t)))
      if(week!==lastWeek||oldPlan!==r){
        const marked=r.p.events.filter(e=>e.observedAt<=t&&e.effectiveAt>=r.weeks[week]&&e.effectiveAt<r.weeks[week+1])
          .map(e=>local(e.effectiveAt,r.p.zone).dayOfWeek-1)
        const key=[r.p.zone,r.weeks[week],week,...marked].join('/')
        if(marks!==key){
          const days=Array.from({length:7},(_,i)=>local(r.weeks[week]+i*1440+720,r.p.zone).day)
          const calendarWeek=comparison?local(t,r.p.zone).weekOfYear:undefined
          home.print(calendarWeek??week+1,days,marked)
          marks=key
        }
        lastWeek=week
      }
      lastMinute=m
      oldPlan=r
      dirty=true
    }
    if(settings.reduced&&!force&&!dirty)return
    const pose=movement(r,settings.reduced?m:t,minute,comparison?1320:1350)
    const fraction=r.p.need?Math.min(1,Math.max(0,atTime(r,t).done/r.p.need)):0
    const cloudy=settings.weather===2||settings.weather===0&&climate(r,t).rainy
    paint(pose,w,cloudy,fraction)
  }
  function show(state:Snapshot,elapsed:number){
    if(!width||!height||lost)return
    if(previous===state&&!dirty&&settings.reduced)return
    if(previous!==state){
      home.print(state.week,state.days,[])
      home.decorate(state.home,state.awards)
      previous=state
    }
    previousTime=elapsed
    minute=state.minute
    const time=settings.reduced?0:elapsed
    paint(state.town?outing(state,time):state.pose(time),width,state.rain,state.progress,state)
  }
  function paint(pose:ReturnType<typeof movement>,w:number,cloudy:boolean,fraction:number,state?:Snapshot){
    const meeting=state?.place==='friends'&&!state.town
    if(state?.town){
      town??=neighborhood(root,k)
      town.animate(state,pose)
    }
    if(town)town.root.visible=!!state?.town
    if(cafe){
      cafe.root.visible=meeting
      if(meeting)cafe.talk(pose,state)
    }
    const {x,z,outdoor,sit,seconds,sleeping,walking}=pose
    shop.root.visible=pose.working
    pier.visible=walking&&outdoor&&!state?.town
    home.root.visible=!outdoor
    home.chair.position.x=-1.58-.87*(1-sit)
    home.details.visible=!settings.eco
    const sun=Math.max(0,Math.min(1,.43+Math.cos((minute-720)*Math.PI/720)))
    const daylight=cloudy?sun*.57:sun
    if(pose.working)shop.drive(seconds,minute,daylight)
    if(!outdoor)home.light(daylight,seconds,minute,sleeping,fraction)
    ocean(seconds,daylight,outdoor,cloudy,settings.eco)
    rain(seconds,cloudy&&!settings.eco,outdoor)
    hemi.intensity=1.06+daylight*.89
    hemi.color.copy(cool).lerp(warm,Math.min(1,daylight*1.84))
    key.color.copy(nightColor).lerp(cloudy?cool:duskColor,Math.min(1,sun*3.1)).lerp(dayColor,Math.max(0,(sun-.45)/.55))
    key.intensity=.91+daylight*1.57
    rim.intensity=1.06+daylight*.24
    actor.root.position.set(x,sleeping?1.397:outdoor?0:.057*(1-sit),z)
    actor.root.rotation.set(sleeping?-Math.PI/2:0,sleeping?0:pose.yaw,0)
    actor.pose(pose,state?.coat??settings.outfit,state?.look)
    const mode=state?.town?4:settings.mode
    renderer.render(scene,view.frame(w,height,mode,meeting?0:x,outdoor,angle,zoom,footer,top,
      sleeping?-1.13:z,pose.working))
    dirty=false
  }
  function render(r:Plan,t:number,force=false,peer?:Plan){
    if(!width||!height||lost)return
    if((settings.mode===3||comparison)&&peer){
      const split=Math.floor(width/2)
      renderer.setScissorTest(true)
      renderer.setScissor(0,0,split,height)
      renderer.setViewport(0,0,split,height)
      draw(r,t,split,true)
      renderer.setScissor(split,0,width-split,height)
      renderer.setViewport(split,0,width-split,height)
      draw(peer,t,width-split,true)
      renderer.setScissorTest(false)
      renderer.setViewport(0,0,width,height)
    }else draw(r,t,width,force)
  }
  let start=0,origin=angle
  const ray=new T.Raycaster()
  const targets:T.Object3D[]=[]
  root.traverse(o=>{if(o.userData.action)targets.push(o)})
  actor.root.userData.action='outfit'
  targets.push(actor.root)
  function actionAt(e:PointerEvent){
    if(!open)return
    if(settings.mode===3)return 'compare'
    ray.setFromCamera(new T.Vector2(e.offsetX/width*2-1,-e.offsetY/height*2+1),view.cam)
    const active=targets.filter(o=>{
      for(let n:T.Object3D|null=o;n;n=n.parent)if(!n.visible)return false
      return true
    })
    let hit:T.Object3D|null=ray.intersectObjects(active)[0]?.object??null
    while(hit&&!hit.userData.action)hit=hit.parent
    return hit?.userData.action
  }
  canvas.onpointerdown=e=>{start=e.clientX;origin=angle;canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId)){
      const action=actionAt(e)
      canvas.style.cursor=action?'pointer':'grab'
      canvas.title=({outfit:'Đổi áo',pet:'Đến giờ nghỉ',schedule:'Lịch tuần',why:'Xem cách tính',progress:'Vườn tiến độ',compare:'So sánh'} as Record<string,string>)[action]??''
      return
    }
    angle=Math.max(.15,Math.min(1.31,origin+(e.clientX-start)*.006))
    dirty=true
  }
  canvas.onpointerup=e=>{
    if(Math.abs(start-e.clientX)>4)return
    const action=actionAt(e)
    if(action)open?.(action)
  }
  canvas.onwheel=e=>{zoom=Math.min(1.65,Math.max(.79,zoom-e.deltaY*.0007));dirty=true}
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;failure(cafe?'Đang khôi phục hình ảnh. Bạn vẫn có thể chọn hành động.':'Mất WebGL · Mở bảng lịch trong khi phục hồi')})
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;dirty=true;failure('')})
  function economy(value:boolean){
    settings.eco=value
    key.castShadow=!value
    resize()
  }
  function measure(dt:number){
    if(!settings.eco&&!settings.reduced&&dt>.034&&++slow===45)economy(true)
  }
  function dispose(){
    observer.disconnect()
    scene.traverse(o=>{
      if(o instanceof T.Mesh||o instanceof T.Sprite||o instanceof T.LineSegments){
        o.geometry.dispose()
        o.material.map?.dispose()
        o.material.dispose()
      }
    })
    key.shadow.dispose()
    renderer.dispose()
    canvas.remove()
  }
  function photo(state:Snapshot){
    if(lost||!width||!height)return ''
    const before=settings.mode
    settings.mode=1
    show(state,1.5)
    const shot=canvas.toDataURL('image/jpeg',.77)
    settings.mode=before
    dirty=true
    return shot
  }
  return {render,show,photo,settings,measure,economy,dirty:()=>dirty,dispose,
    reset:()=>{angle=.647;zoom=1;dirty=true},stats:()=>({...renderer.info.memory,calls:renderer.info.render.calls})}
}
