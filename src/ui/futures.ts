import {advanceClock,highlights,openingTime} from './lifePlayback.ts'
import type {Plan} from '../engine/schedule.ts'
import {clock,hours,instant,local,stamp} from '../domain/calendar.ts'
import {compareLives,examples,isEvent,original,routine,scenePlan,weekOf,zone,type Decision,type Experiment} from '../engine/futures.ts'
import {download,ics} from '../adapters/export.ts'
import {lives,type SavedLife} from '../storage/lives.ts'
import type {world} from '../scene/world.ts'
import {btn,esc,icon,num,$} from './components.ts'
import {frame,title,report,pathNames,explain,activity,weekView,badge,amount} from './lifeViews.ts'
import {heading,wizard,readStep,tryForm,readExperiment} from './lifeForms.ts'

export function futures(){
  const root=$('#app')
  root.className='lives'
  root.innerHTML=frame()
  const panel=$('#lifePanel')
  const library=lives(),samples=examples()
  const watch=$<HTMLInputElement>('[name=watch]')
  const slider=$<HTMLInputElement>('#hourRange')
  let record:SavedLife|undefined=library.items[0]
  let decision=record?.decision??samples[0]
  let test=record?.experiment??original()
  let paths:ReturnType<typeof compareLives>
  let month=3,day=0,minute=600
  let a:Plan,b:Plan
  let scene:ReturnType<typeof world>|undefined
  let animation=0,last=0,elapsed=0,running=true,playing=false
  let moments:number[]=[],position=0
  let draft:Decision,step=0,single=false,timeOnly=false
  const selected=()=>paths[0][month-1].days[day]
  const warn=()=>{
    const status=$('#lifeStatus')
    status.textContent=library.warning
    if(library.warning)status.innerHTML+=' '+btn('dismiss','Đóng')
  }
  function store(item:SavedLife){
    const ok=library.put(item)
    warn()
    if(ok)record=item
    return ok
  }
  function show(name:string,html:string){
    const editing=name==='edit'||name==='test'
    $('.lifeDate').inert=editing
    $('#pathLabels').inert=editing
    panel.innerHTML=html
    panel.scrollTop=0
    if(name!=='home'){
      stopFilm()
      panel.querySelector('h1')?.focus({preventScroll:true})
      if(matchMedia('(max-width:850px)').matches)panel.scrollIntoView({block:'start'})
    }
  }
  function home(){
    show('home',report(decision,test,paths,month))
    if(root.scrollTop)root.scrollTop=0
  }
  function libraryView(){
    const saved=library.items.map((item,i)=>btn('open:'+i,esc(item.decision.question)+
      '<small>'+esc(item.decision.options[0].name)+' / '+esc(item.decision.options[1].name)+'</small>',undefined,'lifeList')).join('')
    show('library',heading('Bạn muốn thử điều gì?')+
      btn('mine','Tạo mô phỏng của tôi','Plus','primary wide')+
      '<h3>Thử ngay với ví dụ</h3>'+
      samples.map((d,i)=>btn('sample:'+i,esc(d.question)+icon('ChevronRight'),undefined,'lifeList')).join('')+
      (saved?'<h3>Đã lưu trên máy</h3>'+saved:'')+
      '<h3>Công cụ khác</h3><a class="lifeList" href="?plan">Xếp lịch một việc '+icon('CalendarDays')+'</a>'+
      '<a class="lifeList" href="?advanced">Mô phỏng nâng cao '+icon('Settings2')+'</a>')
  }
  function controls(){
    $('#dayPlay').innerHTML=btn('playDay',playing?'Dừng xem':'Xem một ngày',playing?'Pause':'Play','outline')
    $('#pauseLife').innerHTML=btn('pause','',running?'Pause':'Play','ghost',running?'Tạm dừng nhân vật':'Cho nhân vật chuyển động')
  }
  function stopFilm(){
    if(!playing)return
    playing=false
    controls()
  }
  function seek(time:number){
    elapsed=0
    minute=time
    const t=selected().start+minute
    slider.value=String(minute)
    slider.setAttribute('aria-valuetext',clock(minute))
    slider.style.setProperty('--at',minute/1439*100+'%')
    $('#hour').textContent=clock(minute)
    $('#activities').innerHTML=activity(a,t)+activity(b,t)
    scene?.render(a,t,true,b)
  }
  function setDay(index:number){
    stopFilm()
    day=index
    const left=selected(),right=paths[1][month-1].days[day]
    a=scenePlan(left,decision.goal)
    b=scenePlan(right,decision.goal)
    $('#pathLabels').innerHTML=pathNames(decision)
    watch.value=left.date
    $('#watchDate').textContent=stamp(left.start,zone).split(' · ')[0]+'/'+left.date.slice(0,4)
    $<HTMLButtonElement>('[data-go=yesterday]').disabled=watch.value===watch.min
    $<HTMLButtonElement>('[data-go=tomorrow]').disabled=watch.value===watch.max
    seek(minute)
  }
  function setMonth(n:number,focus?:number){
    month=n
    const days=paths[0][month-1].days
    const index=days.findIndex((d,i)=>focus!==undefined?d.start===focus:d.active&&paths[1][month-1].days[i].active)
    setDay(Math.max(0,index))
    home()
  }
  function visit(dayStart:number){
    const index=paths[0].findIndex(v=>v.days.some(d=>d.start===dayStart))
    if(index>=0)setMonth(index+1,dayStart)
  }
  function load(d:Decision,x:Experiment,item?:SavedLife,at=3){
    decision=d
    test=x
    record=item
    paths=compareLives(d,x)
    watch.min=d.date
    watch.max=paths[0][11].days.at(-1)!.date
    $('#topic').innerHTML=title(d,!item)
    setMonth(at)
    seek(openingTime(a,b,selected().start))
  }
  function edit(index:number){
    draft=structuredClone(decision)
    timeOnly=false
    single=index>=0
    step=index+1
    show('edit',wizard(draft,step,single))
  }
  function change(x:Experiment,at:number){
    let updated:SavedLife|undefined
    if(record){
      // A committed real-world week keeps its original assumptions.
      updated={id:record.week?crypto.randomUUID():record.id,decision,experiment:x}
      if(!store(updated))return
    }
    load(decision,x,updated,at)
  }
  function choose(){
    const choices=decision.options.map((v,i)=>btn('week:'+i,badge(i)+esc(v.name)+icon('ChevronRight'),undefined,'lifeList')).join('')
    show('choose',heading('Bạn muốn thử hướng nào?')+
      '<p>Lấy 7 ngày đầu từ '+stamp(paths[0][0].days[0].start,zone,'date')+'. Bạn có thể tải lịch và ghi lại kết quả.</p>'+
      (test.switchAt>1?'<p>B bắt đầu giống A và đổi từ tháng '+test.switchAt+'.</p>':'')+choices+
      (record?.week?btn('review','Xem tuần đã chọn','NotebookPen','wide outline'):'')+
      btn('mine','Đổi ngày bắt đầu','CalendarDays','textlink'))
  }
  function week(){
    const w=record!.week!
    const days=weekOf(paths[w.side],w.start)
    const expected=days.reduce((sum,d)=>sum+d.focus,0)
    const delta=(w.actual??0)-expected
    const result=delta===0?'Đúng như dự kiến.':(delta>0?'Nhiều hơn ':'Ít hơn ')+hours(Math.abs(delta))+' so với dự kiến.'
    show('week',heading('Tuần của bạn · '+(w.side?'B':'A'))+
      weekView(days,decision.goal)+
      (days.some(d=>routine(d).length)?btn('calendar','Tải lịch 7 ngày (.ics)','Download','wide primary'):'')+
      '<form id="reality"><h3>Đối chiếu cuối tuần</h3><label>Số giờ thực tế cho '+esc(decision.goal)+
      '<input type="number" min="0" max="112" step="0.25" name="actual" required value="'+(w.actual===null?'':w.actual/60)+'"></label>'+
      (w.actual===null?'':'<p class="meaning">'+result+'</p>')+
      '<button class="outline">Lưu số giờ thực tế</button></form>'+btn('home','Trở về mô phỏng','ArrowLeftRight','wide'))
  }
  function act(action:string){
    const [key,value]=action.split(':')
    const i=Number(value)
    switch(key){
      case 'home':home();break
      case 'library':libraryView();break
      case 'sample':load(samples[i],original());break
      case 'open':{
        const item=library.items[i]
        load(item.decision,item.experiment,item)
        break
      }
      case 'dismiss':$('#lifeStatus').replaceChildren();break
      case 'mine':edit(-1);break
      case 'edit':edit(i);break
      case 'back':step--;show('edit',wizard(draft,step,false,timeOnly));break
      case 'month':setMonth(i);break
      case 'date':{
        const at=local(i,zone)
        visit(at.startOfDay().epochMilliseconds/60000)
        seek(at.hour*60+at.minute)
        break
      }
      case 'time':stopFilm();seek(i*60);break
      case 'yesterday':visit(selected().start-1440);break
      case 'tomorrow':visit(selected().start+1440);break
      case 'math':show('math',heading('Tiền và thời gian')+explain(decision,paths,month));break
      case 'experiment':show('test',tryForm(test));break
      case 'costly':$<HTMLInputElement>('[name=expense]').value='5';break
      case 'lose':$<HTMLInputElement>('[name=unpaid]').checked=true;break
      case 'reset':change(original(),month);break
      case 'choose':choose();break
      case 'week':{
        const side=i===0?0:1
        if(record?.week?.side!==side){
          const item:SavedLife={id:record?.week?crypto.randomUUID():record?.id??crypto.randomUUID(),decision,experiment:test,
            week:{side,start:paths[side][0].days[0].start,actual:null}}
          if(!store(item))return
          $('#topic').innerHTML=title(decision,false)
        }
        week()
        break
      }
      case 'review':week();break
      case 'calendar':{
        const w=record!.week!
        const tasks=weekOf(paths[w.side],w.start).flatMap(routine)
        download('tuan-cua-toi.ics',ics({id:record!.id,at:Date.now(),tasks},decision.goal))
        break
      }
      case 'playDay':
        if(playing){stopFilm();break}
        moments=highlights(a,b,selected().start)
        playing=true
        position=0
        seek(moments[0])
        controls()
        break
      case 'pause':
        stopFilm()
        running=!running
        if(running&&scene)scene.settings.reduced=false
        controls()
        break
    }
  }
  root.onclick=e=>{
    const action=(e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go
    if(action)act(action)
  }
  panel.addEventListener('invalid',e=>{
    const more=(e.target as Element).closest('details')
    if(more)more.open=true
  },true)
  panel.oninput=e=>{
    const input=e.target as HTMLInputElement
    const form=input.form
    if(!form||form.id!=='lifeSetup')return
    if(input.name==='noMoney'){
      for(const field of ['cost','savings']){
        const box=form.querySelector<HTMLInputElement>('[name='+field+']')!
        if(input.checked)box.dataset.previous=box.value
        box.value=input.checked?'0':box.dataset.previous??'0'
        box.readOnly=input.checked
      }
    }
    if(step>0){
      if(input.name==='work'&&input.value==='0'){
        $<HTMLInputElement>('[name=travel]').value='0'
      }
      $('#dailyNote').textContent=form.days.value+' ngày/tuần · '+form.travel.value+' phút đi một chiều'
      $('#feeNote').textContent='Chi ban đầu · '+amount(Math.round(Number(form.upfront.value)*1_000_000))
    }
  }
  root.onsubmit=e=>{
    e.preventDefault()
    const form=e.target as HTMLFormElement
    try{
      if(form.id==='lifeSetup'){
        if(step===0)timeOnly=$<HTMLInputElement>('[name=noMoney]').checked
        draft=readStep(draft,step)
        if(!single&&step<2){
          step++
          show('edit',wizard(draft,step,false,timeOnly))
        }else{
          const experiment=single?test:original()
          const item={id:crypto.randomUUID(),decision:draft,experiment}
          if(store(item))load(draft,experiment,item,month)
        }
      }else if(form.id==='tryChange'){
        const x=readExperiment()
        change(x,Math.max(month,x.switchAt,isEvent(x)?x.shock:1))
      }else if(form.id==='reality'&&record?.week){
        if(store({...record,week:{...record.week,actual:Math.round(num('actual')*60)}}))week()
      }
    }catch(e){
      const issue=form.querySelector('.formIssue')
      if(issue){
        issue.textContent=e instanceof Error?e.message:'Kiểm tra các số vừa nhập.'
        issue.scrollIntoView({block:'nearest'})
      }
    }
  }
  slider.oninput=()=>{stopFilm();seek(+slider.value)}
  watch.onchange=()=>{
    if(watch.value&&watch.validity.valid)visit(instant(watch.value,zone))
  }
  root.addEventListener('keydown',e=>{if(e.key==='Escape'){stopFilm();home()}})
  function animate(now:number){
    animation=requestAnimationFrame(animate)
    const dt=(now-last)/1000
    if(dt<1/32)return
    last=now
    if(document.hidden||dt>1)return
    elapsed+=dt
    if(playing&&elapsed>=3.5){
      if(position+1===moments.length)stopFilm()
      else seek(moments[++position])
    }
    if(!scene)return
    if(running&&!scene.settings.reduced){
      if(dt>.045)scene.measure(dt)
      scene.render(a,advanceClock(selected().start+minute,elapsed),false,b)
    }else if(scene.dirty())scene.render(a,selected().start+minute,true,b)
  }
  load(decision,test,record)
  warn()
  return {dispatch:null,start:(v?:typeof scene)=>{
    scene=v
    if(scene){
      scene.settings.mode=3
      running=!scene.settings.reduced
      seek(minute)
    }else root.classList.add('noWebGL')
    controls()
    animation=requestAnimationFrame(animate)
  },dispose:()=>{cancelAnimationFrame(animation);scene?.dispose()}}
}
