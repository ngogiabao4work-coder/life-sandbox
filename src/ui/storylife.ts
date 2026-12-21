import type {world} from '../scene/world.ts'
import {prediction,outcome,twins,weekly} from './futureViews.ts'
import type {Projection} from '../engine/prospects.ts'
import {snapshot,type Visit} from '../scene/lifePose.ts'
import {starter,parseLife,dateAt} from '../domain/biography.ts'
import {library,fresh,tree,decode} from '../storage/lifetree.ts'
import {encounter,label,type Move} from '../engine/encounters.ts'
import {automatic} from '../engine/lifetime.ts'
import {feeling} from '../engine/mind.ts'
import {$,btn,checked,esc,num,val,money} from './components.ts'
import {editor,introduction,readBio} from './biographyForm.ts'
import {branches,comparison,memory} from './branches.ts'
import {shell,identity,dashboard,controls,now,emotions,people,alternatives,fast,menu} from './storyViews.ts'

export function storylife(){
  const host=$('#app')
  host.className='storylife'
  host.innerHTML=shell
  const modal=$<HTMLDialogElement>('#s-modal')
  const book=library(),records=book.records
  const current=()=>tree(records.lives[records.current])
  let t=current(),p=t.l.bio,draft=starter(),intro=''
  let scene:ReturnType<typeof world>|undefined
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
  let frame=0,elapsed=0,last=0,inside=false,view=snapshot(p,now(t))
  let worker:Worker|undefined
  let visit:Visit='moment',tour=false,tourStep=0
  let pair:[number,number]|undefined
  const day:Visit[]=['morning','town','moment','home','sleep']
  const captions={moment:'',morning:'Buổi sáng',town:'Dạo phố',home:'Góc nhà',sleep:'Đêm muộn',twins:'Hai phiên bản'}
  let selected=t.l.at,pinned:number|null=null
  function draw(clock:number){
    frame=requestAnimationFrame(draw)
    const dt=Math.min(.15,(clock-last)/1000)
    if(!scene||dt<.031)return
    last=clock
    if(document.hidden||modal.open||paused&&!scene.dirty())return
    if(!paused&&dt>.065)scene.measure(dt)
    if(!paused)elapsed+=dt
    if(tour&&elapsed>=7){
      tourStep=(tourStep+1)%day.length
      changeVisit(day[tourStep])
    }
    scene.show(view,elapsed)
  }
  function changeVisit(next:Visit){
    elapsed=0
    visit=next
    inside=visit==='home'
    camera()
    if(!paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      $('#scene').animate([{opacity:.44,filter:'blur(3px)'},{opacity:1,filter:'none'}],{duration:420,easing:'ease-out'})
    }
  }
  function camera(){
    const active=visit==='twins'&&pair?t.nodes[pair[0]]:now(t)
    view=snapshot(p,active,visit,visit==='twins'&&pair?t.nodes[pair[1]]:undefined)
    const caption=view.town&&view.companion?'Dạo phố cùng '+view.companion.name:captions[visit]
    $('#s-identity').innerHTML=identity(p,active,inside,paused,caption)
    if(visit==='twins')$('#s-identity').innerHTML=btn('return','Trở về','Undo2','v-exit')
    else if(tour){
      $('#s-identity').innerHTML=btn('tour','Dừng xem','Pause','v-exit')+
        '<div class="s-cameras">'+day.map((v,i)=>btn('jump:'+i,'',(['Sunrise','Route','Heart','House','MoonStar'] as const)[i],tourStep===i?'chosen':'',captions[v]||'Khoảnh khắc tháng này')).join('')+'</div>'
    }
    if(scene){
      scene.settings.mode=inside?0:1
      scene.reset()
      scene.show(view,elapsed)
    }
  }
  function refresh(){
    if(modal.open)modal.close()
    cancelTrials()
    tour=false
    changeVisit('moment')
    $('#s-controls').innerHTML=controls(t)
    $('#s-side').innerHTML=dashboard(t)
    $('#s-side').scrollTop=0
    host.scrollTop=0
    book.persist()
    $('#s-warning').textContent=book.warning()
  }
  function switchLife(index:number){
    records.current=index
    t=current()
    p=t.l.bio
    pinned=null
    pair=undefined
    refresh()
  }
  function dialog(title:string,content:string,wide=false){
    modal.onchange=null
    cancelTrials()
    modal.classList.toggle('large',wide)
    modal.innerHTML='<div class="s-row s-top"><h2 id="s-title">'+esc(title)+'</h2>'+btn('close','','X','ghost','Đóng')+'</div><div class="s-body">'+content+'<p class="s-note" id="problem" role="alert"></p></div>'
    if(!modal.open)modal.showModal()
    $('.s-body').scrollTop=0
    modal.querySelector('button')?.focus({preventScroll:true})
  }
  function problem(error:unknown){
    const msg=error instanceof Error?error.message:'Không thể tiếp tục'
    if(modal.open)$('#problem').textContent=msg
    else dialog('Thông báo','<p>'+esc(msg)+'</p>')
  }
  function showTree(id:number){
    selected=id
    dialog('Cây cuộc đời',branches(t,id,pinned),true)
    modal.querySelector('.picked')?.scrollIntoView({block:'nearest'})
    const photo=()=>{
      const img=$<HTMLImageElement>('#v-photo')
      if(!img||!scene)return
      const src=scene.photo(snapshot(p,t.nodes[selected]))
      scene.show(view,elapsed)
      if(src){img.src=src;img.hidden=false}
    }
    photo()
    const slider=modal.querySelector<HTMLInputElement>('#rewind')
    const path=t.ancestry(id)
    if(slider)slider.onchange=photo
    if(slider)slider.oninput=()=>{
      $('#v-photo').hidden=true
      selected=path[Number(slider.value)]
      $('#memory').innerHTML=memory(t,selected,pinned)
    }
  }
  function cancelTrials(){
    worker?.terminate()
    worker=undefined
  }
  modal.oncancel=cancelTrials
  function runTrials(){
    cancelTrials()
    const s=now(t)
    const options=encounter(p,s).choices
    const actions=[options[num('left')],options[num('right')]]
    if(actions[0]===actions[1])throw Error('Chọn hai hướng khác nhau để so sánh.')
    const horizon=Math.min([3,12,60][num('horizon')],(110-p.age)*12-s.n)
    if(!horizon)throw Error('Chọn một mốc trước 110 tuổi.')
    $('#problem').textContent=''
    $('#forecast').innerHTML='<p>Đang chạy 200 cặp…</p>'+btn('cancelTrials','Hủy','X')
    const job=new Worker(new URL('../workers/prospects.worker.ts',import.meta.url),{type:'module'})
    worker=job
    job.onmessage=(e:MessageEvent<Projection>)=>{
      if(job!==worker)return
      $('#forecast').innerHTML=outcome(e.data,horizon)
      cancelTrials()
    }
    job.onerror=()=>{
      if(job!==worker)return
      $('#forecast').textContent='Không chạy được mô phỏng. Hãy thử lại.'
      cancelTrials()
    }
    job.postMessage({profile:p,origin:s,actions,horizon})
  }
  function goal(){
    dialog('Tuần này của bạn',weekly(t))
    $<HTMLFormElement>('#weekGoal').onsubmit=e=>{
      e.preventDefault()
      if(!t.l.goals.some(g=>g.at===t.l.at)&&t.l.goals.length>=5000)return problem(Error('Đã đủ 5.000 ghi chú.'))
      const task=val('task').trim()
      if(!task)return problem(Error('Hãy ghi một việc bạn muốn làm.'))
      const item={at:t.l.at,task,done:checked('done'),note:val('note').trim()}
      t.l.goals=t.l.goals.filter(g=>g.at!==item.at).concat(item)
      refresh()
    }
  }
  function fastForward(count:number){
    const strategy=['balance','work','study','build','normal'][num('strategy')]
    const stop=checked('stop')
    const first=t.l.at,start=now(t)
    const highlights:string[]=[]
    try{
      for(let i=0;i<count;i++){
        if(i&&stop&&encounter(p,now(t)).important)break
        t.choose(automatic(p,now(t),strategy))
        const s=now(t)
        if(s.achievements.length)highlights.push(dateAt(p,s.n)+' · '+s.achievements.join(', '))
        if(s.cash<0&&!highlights.some(line=>line.includes('Số dư âm')))highlights.push(dateAt(p,s.n)+' · Số dư âm')
      }
    }finally{refresh()}
    const s=now(t)
    dialog('Đã qua '+(s.n-start.n)+' tháng',
      '<p>'+feeling(start.mind)+' → '+feeling(s.mind)+'<br>Số dư '+money(start.cash*1000)+' → '+money(s.cash*1000)+'</p>'+
      highlights.slice(0,8).map(line=>'<p>'+esc(line)+'</p>').join('')+
      (s.n-start.n<count?'<p>Dừng trước “'+esc(encounter(p,s).title)+'”.</p>':'')+
      '<div class="s-actions">'+btn('resume:'+first,'Quay lại','Undo2')+btn('tree','Xem cây','GitBranch')+btn('close','Sống tiếp','Play','primary')+'</div>')
  }
  function form(){
    dialog('Tạo nhân vật',editor(draft))
    $<HTMLFormElement>('#createBio').onsubmit=e=>{
      e.preventDefault()
      try{
        book.add(fresh(readBio(draft),true))
        switchLife(records.current)
      }catch(error){$('#formNote').textContent=(error as Error).message}
    }
  }
  function download(){
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(records)],{type:'application/json'}))
    link.download='Life-Sandbox.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  }
  function openMenu(){
    dialog('Cuộc đời của bạn',menu(records.lives,records.current))
    const file=$<HTMLInputElement>('#loadLife')
    file.onchange=async()=>{
      const f=file.files?.[0]
      if(!f)return
      try{
        if(f.size>8000000)throw Error()
        const stash=decode(await f.text())
        book.add(stash.lives[stash.current])
        switchLife(records.current)
      }catch{problem(Error('Kiểm tra tệp sao lưu Life Sandbox 3.0 hoặc 4.0 (tối đa 8 MB) và giới hạn 50 cuộc đời.'))}
    }
  }
  function handle(go:string){
    const [key,arg]=go.split(':')
    switch(key){
      case 'close':cancelTrials();return modal.close()
      case 'weekly':return goal()
      case 'predict':
        dialog('Thử 200 tương lai',prediction(t))
        modal.onchange=e=>{
          if((e.target as HTMLElement).tagName==='SELECT'&&modal.querySelector('#forecast')){
            cancelTrials()
            $('#forecast').textContent=''
          }
        }
        return
      case 'runTrials':return runTrials()
      case 'cancelTrials':cancelTrials();$('#forecast').textContent='Đã hủy.';return
      case 'family':return dialog('Cùng nuôi con','<p>Trong mô phỏng, nuôi con cần thêm 2 triệu mỗi tháng trong 18 năm và 14 giờ mỗi tuần trong 5 năm đầu, sau đó là 6 giờ.</p>'+btn('act:family','Đón con về nhà','Heart','primary'))
      case 'twins':
        if(!pair)return
        modal.close()
        tour=false
        changeVisit('twins')
        $('#s-controls').innerHTML=''
        $('#s-side').innerHTML=twins(t,...pair)
        $('#s-side').scrollTop=0
        return
      case 'versus':if(pair)dialog('Hai hướng đi',comparison(t,...pair));return
      case 'return':return refresh()
      case 'menu':return openMenu()
      case 'download':return download()
      case 'import':return $('#loadLife').click()
      case 'open':return switchLife(+arg)
      case 'camera':tour=false;return changeVisit(inside?'moment':'home')
      case 'town':tour=false;return changeVisit(visit==='town'?'moment':'town')
      case 'tour':tour=!tour;paused=false;tourStep=0;return changeVisit(tour?'morning':'moment')
      case 'jump':tourStep=+arg;return changeVisit(day[tourStep])
      case 'pause':
        paused=!paused
        return camera()
      case 'act':t.choose(arg as Move);return refresh()
      case 'continue':{
        const s=now(t)
        const event=encounter(p,s)
        const next=automatic(p,s,'balance')
        return dialog('Sống tiếp một tháng','<p>'+esc(event.title)+'</p><div class="s-options">'+event.choices.map(m=>btn('act:'+m,esc(label(p,m)))).join('')+
          '</div><h3>Để nhân vật tự chọn</h3>'+btn('act:'+next,esc(label(p,next)),'Play','primary')+'<p><small>Tự cân bằng theo trạng thái hiện tại. Bạn có thể lùi lại bất cứ lúc nào.</small></p>')
      }
      case 'prev':t.l.at=t.l.steps[t.l.at-1].parent;return refresh()
      case 'tree':return showTree(t.l.at)
      case 'node':return showTree(+arg)
      case 'pin':
        if(pinned===null){pinned=selected;return showTree(selected)}
        if(selected===pinned)throw Error('Hãy chọn một mốc khác trên cây để so sánh.')
        pair=[pinned,selected]
        return dialog('Hai hướng đi',comparison(t,...pair))
      case 'unpin':pinned=null;return showTree(selected)
      case 'resume':t.l.at=arg===undefined?selected:+arg;return refresh()
      case 'mind':return dialog('Bản thân · '+feeling(now(t).mind),emotions(t))
      case 'people':return dialog('Mối quan hệ',people(t))
      case 'confirmSplit':return dialog('Kết thúc mối quan hệ?', '<p>Hai người sẽ chia tay trong nhánh này.</p><div class="s-actions">'+btn('people','Để sau')+btn('act:split','Chia tay')+'</div>')
      case 'more':return dialog('Bạn muốn làm gì?',alternatives(t))
      case 'skip':return dialog('Tua nhanh',fast)
      case 'fast':return fastForward(+arg)
      case 'new':intro='';draft=starter();return dialog('Tạo cuộc đời',introduction())
      case 'backIntro':return dialog('Tạo cuộc đời',introduction(intro))
      case 'clone':draft=structuredClone(p);intro='';return form()
      case 'manual':
      case 'parse':
        intro=val('intro')
        draft=key==='parse'?parseLife(intro,starter()):starter()
        return form()
    }
  }
  host.onclick=e=>{
    const go=(e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go
    if(go)try{handle(go)}catch(error){problem(error)}
  }
  refresh()
  return {dispatch:null,start:(value?:ReturnType<typeof world>)=>{
    scene=value
    if(scene){
      scene.settings.reduced=false
      camera()
      frame=requestAnimationFrame(draw)
    }
  },dispose:()=>{cancelTrials();cancelAnimationFrame(frame);scene?.dispose()}}
}
