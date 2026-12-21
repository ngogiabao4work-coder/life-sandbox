import {z} from 'zod'
import {advance,arrange,avoidBusy,currentMinute,goalSchema,newGoal,today,zone,type Goal,type Arrangement} from '../engine/simple.ts'
import {stamp} from '../domain/calendar.ts'
import {ics,download} from '../adapters/export.ts'
import type {world} from '../scene/world.ts'
import {btn,esc,$,icon} from './components.ts'
import {shell,itinerary,editor,notice,summary,availability} from './simpleViews.ts'

const key='life-simple-v1'
const library=z.array(goalSchema)
const minutes=(value:string)=>{
  const [h,m]=value.split(':')
  return Number(h)*60+Number(m)
}

export function simple(){
  const app=$('#app')
  app.className='simple'
  app.innerHTML=shell()
  const sheet=$('#sheet')
  const alert=$('#notice')
  let libraryText:string|null=null
  let saved:Goal[]=[]
  let blocked=false
  const temporary='Chỉ lưu tạm trong thẻ này. Hãy tải lịch trước khi đóng.'
  try{
    libraryText=localStorage.getItem(key)
    if(libraryText){
      const items=library.parse(JSON.parse(libraryText))
      items.forEach(arrange)
      saved=items
    }
  }catch{
    blocked=true
    alert.textContent='Không đọc được lịch cũ. '+temporary
  }
  let active:Goal|undefined=saved[0]
  let draft:Goal|undefined
  let busy:Arrangement['sessions']=[]
  function otherSessions(id:string){
    return saved.filter(g=>g.id!==id).flatMap(g=>[...g.done,...arrange(g).sessions])
  }
  let previous:Goal|undefined
  let sample=false
  let scene:ReturnType<typeof world>|undefined
  let frame=0,last=0,running=true
  let preview:Arrangement
  let cursor=0,origin=0

  function store(goal:Goal){
    const next=[goal,...saved.filter(item=>item.id!==goal.id)]
    if(!blocked){
      try{
        if(localStorage.getItem(key)!==libraryText){
          alert.innerHTML='Lịch vừa đổi ở thẻ khác. <a href="?plan">Tải lại lịch mới</a>'
          return false
        }
        const text=JSON.stringify(next)
        localStorage.setItem(key,text)
        libraryText=text
        alert.textContent=''
      }catch{alert.textContent=temporary}
    }
    saved=next
    return true
  }
  function paint(arr:Arrangement,example=false){
    preview=arr
    const next=arr.sessions[0]
    origin=next?.a??arr.plan.start+1080
    cursor=origin
    $('#sceneTime').textContent=example||!next?'Minh họa': 'Xem trước · '+stamp(origin,zone)
    scene?.render(arr.plan,cursor,true)
  }
  function motion(){
    $('#motion').innerHTML=btn('pause','',running?'Pause':'Play','ghost',running?'Dừng chuyển động':'Bật chuyển động')
  }
  function animate(now:number){
    frame=requestAnimationFrame(animate)
    const dt=last?(now-last)/1000:0
    last=now
    if(!scene||document.hidden||dt>2)return
    if(running&&!scene.settings.reduced){
      cursor=origin+(cursor-origin+dt/60)%1
      scene.measure(dt)
    }
    if((running&&!scene.settings.reduced)||scene.dirty())scene.render(preview.plan,cursor)
  }
  function show(html:string){
    sheet.innerHTML=html
    $('#planner').scrollTop=0
    app.scrollTop=0
    sheet.querySelector('h1')?.focus({preventScroll:true})
  }
  function view(goal:Goal){
    draft=undefined
    active=goal
    const arr=arrange(goal)
    show(itinerary(goal,arr,!!previous,sample))
    paint(arr,sample)
  }
  function read(){
    const form=$<HTMLFormElement>('#quick')
    const data=new FormData(form)
    const get=(field:string)=>String(data.get(field)??'')
    const goal={...draft!,title:get('title').trim(),minutes:Number(get('hours'))*60,
      deadline:get('deadline'),days:data.getAll('day').map(Number),
      start:minutes(get('start')),end:minutes(get('end')),from:currentMinute(),
      skip:data.has('restore')?[]:draft!.skip}
    if(Number.isFinite(goal.start+goal.end))$('#timeRange').textContent=availability(goal)
    if(!goal.days.length)throw Error('Chọn ít nhất một ngày rảnh.')
    if(!goalSchema.safeParse({...goal,title:goal.title||'Ví dụ'}).success){
      throw Error('Kiểm tra số giờ, ngày và giờ rảnh.')
    }
    return avoidBusy(goal,busy)
  }
  function estimate(){
    try{
      const arr=arrange(read())
      $('#estimate').innerHTML=summary(arr)
      paint(arr,true)
    }catch(e){
      $('#estimate').innerHTML=notice((e as Error).message,true)
    }
  }
  function edit(goal?:Goal){
    draft=goal??newGoal()
    busy=otherSessions(draft.id)
    show(editor(draft,!!goal,!!active))
    $('#quick').addEventListener('invalid',e=>{
      if((e.target as Element).closest('#availability'))$<HTMLDetailsElement>('#availability').open=true
    },true)
    $('#quick').addEventListener('input',estimate)
    estimate()
  }
  function saveGoal(goal:Goal){
    if(!store(goal))return
    previous=active?.id===goal.id&&!sample?active:undefined
    sample=false
    view(goal)
  }
  sheet.onsubmit=e=>{
    e.preventDefault()
    try{
      const goal=read()
      if(!goal.title)throw Error('Nhập tên việc bạn muốn làm.')
      const arr=arrange(goal)
      if(arr.plan.missing){
        $('#estimate').innerHTML=summary(arr)
        $('#estimate').scrollIntoView({block:'nearest'})
        return
      }
      saveGoal(goal)
    }catch(e){$('#estimate').innerHTML=notice((e as Error).message,true)}
  }
  app.onclick=e=>{
    const action=(e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go
    if(!action)return
    if(action==='pause'){
      running=!running
      if(scene&&running)scene.settings.reduced=false
      motion()
      $('#motion button').focus({preventScroll:true})
      return
    }
    if(action==='example'){
      sample=true
      previous=undefined
      view({...newGoal(),title:'Ôn thi tiếng Anh'})
      return
    }
    if(action==='create'){
      if(sample){active=saved[0];sample=false}
      edit()
      return
    }
    if(!active)return
    switch(action){
      case 'cancel':view(active);break
      case 'edit':edit(active);break
      case 'done':saveGoal(advance(active,'done'));break
      case 'skip':saveGoal(avoidBusy(advance(active,'skip'),otherSessions(active.id)));break
      case 'undo':
        if(previous&&store(previous)){
          const restored=previous
          previous=undefined
          view(restored)
        }
        break
      case 'export':
        download('lich.ics',ics({id:active.id,at:Date.now(),tasks:arrange(active).sessions},active.title))
        break
      case 'saved':
        show('<h1 tabindex="-1">Việc đã lưu</h1><p>Chọn một việc để xem lịch và đánh dấu đã làm.</p>'+
          saved.map(g=>btn('pick:'+g.id,esc(g.title)+icon('ChevronRight'),undefined,'wide')).join('')+
          btn('cancel','Quay lại','ChevronLeft','textlink'))
        break
      default:{
        const choice=saved.find(g=>action==='pick:'+g.id)
        if(choice&&store(choice)){
          previous=undefined
          view(choice)
        }
      }
    }
  }
  let date=today().toString()
  function refreshDate(){
    if(document.hidden||date===today().toString())return
    date=today().toString()
    if(draft){
      const field=$<HTMLInputElement>('[name=deadline]')
      field.min=date
      field.max=today().add({days:89}).toString()
      estimate()
    }else if(active&&sheet.querySelector('.meter'))view(active)
  }
  document.addEventListener('visibilitychange',refreshDate)
  const check=window.setInterval(refreshDate,60000)
  if(active)view(active)
  else edit()
  return {dispatch:null,start:(v?:typeof scene)=>{
    scene=v
    if(!scene){app.classList.add('noScene');return}
    running=!scene.settings.reduced
    motion()
    scene.render(preview.plan,cursor,true)
    frame=requestAnimationFrame(animate)
  },dispose:()=>{
    clearInterval(check)
    document.removeEventListener('visibilitychange',refreshDate)
    cancelAnimationFrame(frame)
    scene?.dispose()
  }}
}
