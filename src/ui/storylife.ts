import {termsFields,readTerms} from './assumptions.ts'
import {equivalent} from '../domain/conditions.ts'
import {ambience} from '../scene/ambience.ts'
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
import {editor,introduction,readBio,updateEditor} from './biographyForm.ts'
import {branches,comparison,memory} from './branches.ts'
import {shell,identity,dashboard,controls,now,emotions,people,alternatives,fast,menu} from './storyViews.ts'

export function storylife(){
  const host=$('#app')
  host.className='storylife'
  host.innerHTML=shell
  const modal=$<HTMLDialogElement>('#s-modal')
  const viewport=window.visualViewport
  function resizeSheet(){
    if(!viewport)return
    modal.style.setProperty('--view41',viewport.height+'px')
    modal.style.setProperty('--lift41',Math.max(0,innerHeight-viewport.height-viewport.offsetTop)+'px')
    if(modal.open&&document.activeElement?.matches('input,textarea,select')){
      document.activeElement.scrollIntoView({block:'nearest'})
    }
  }
  viewport?.addEventListener('resize',resizeSheet)
  const drafts=new Map<string,HTMLFormElement>()
  function restoreForm(id:string,key:string){
    const element=$<HTMLFormElement>('#'+id)
    const saved=drafts.get(key)
    if(saved)element.replaceWith(saved)
    const form=saved??element
    form.oninput=()=>drafts.set(key,form)
    form.onchange=()=>drafts.set(key,form)
    return form
  }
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
  const sound=ambience()
  let leftBranch=-1,treeZoom=1
  let backup:ReturnType<typeof decode>|undefined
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
    $('#scene').getAnimations().forEach(a=>a.cancel())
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
    $('#month41').textContent=dateAt(p,now(t).n)+' · '+now(t).story
    $('#s-side').scrollTop=0
    host.scrollTop=0
    const warning=()=>{
      const area=$('#s-warning')
      area.innerHTML=book.warning()?esc(book.warning())+btn('download','Tải bản sao','Download'):''
    }
    warning()
    book.persistLocked(warning)
  }
  function switchLife(index:number){
    records.current=index
    t=current()
    p=t.l.bio
    leftBranch=-1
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
    resizeSheet()
    $('.s-body').scrollTop=0
    modal.querySelector('button')?.focus({preventScroll:true})
  }
  function problem(error:unknown){
    const msg=error instanceof Error?error.message:'Không thể tiếp tục'
    if(modal.open){
      $('#problem').textContent=msg
      $('#problem').scrollIntoView({block:'nearest'})
    }
    else dialog('Thông báo','<p>'+esc(msg)+'</p>')
  }
  function showTree(id:number){
    selected=id
    dialog('Cây cuộc đời',branches(t,id,pinned),true)
    const year=$<HTMLSelectElement>('#year41')
    year.onchange=()=>{if(year.value)showTree(+year.value)}
    const graph=$('.s-tree')
    const zoom=(value:number)=>{
      treeZoom=Math.min(1.6,Math.max(.7,value))
      $<HTMLElement>('.s-tree ul').style.zoom=String(treeZoom)
    }
    zoom(treeZoom)
    let span=0
    graph.ontouchstart=e=>{if(e.touches.length===2)span=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)}
    graph.ontouchmove=e=>{
      if(e.touches.length!==2||!span)return
      e.preventDefault()
      const distance=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)
      zoom(treeZoom*distance/span)
      span=distance
    }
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
  function duplicate(){
    const same=modal.querySelector<HTMLElement>('#same41')
    if(!same)return false
    const horizon=Math.min([3,12,60][num('horizon')],(110-p.age)*12-now(t).n)
    same.hidden=!equivalent(p,horizon)||num('left')>1||num('right')>1
    return !same.hidden
  }
  function runTrials(){
    cancelTrials()
    const s=now(t)
    const options=encounter(p,s).choices
    const actions=[options[num('left')],options[num('right')]]
    if(actions[0]===actions[1])throw Error('Chọn hai hướng khác nhau để so sánh.')
    const fixed=checked('fixed')
    if(duplicate()&&!checked('control'))throw Error('Hai hướng cùng giả định. Hãy sửa hoặc xác nhận chạy đối chứng.')
    const horizon=Math.min([3,12,60][num('horizon')],(110-p.age)*12-s.n)
    if(!horizon)throw Error('Chọn một mốc trước 110 tuổi.')
    $('#problem').textContent=''
    $('#forecast').innerHTML='<p>Đang chạy 200 cặp…</p>'+btn('cancelTrials','Hủy','X')
    const job=new Worker(new URL('../workers/prospects.worker.ts',import.meta.url),{type:'module'})
    worker=job
    job.onmessage=(e:MessageEvent<Projection>)=>{
      if(job!==worker)return
      $('#forecast').innerHTML=outcome(e.data,horizon,t,actions,fixed)
      cancelTrials()
    }
    job.onerror=()=>{
      if(job!==worker)return
      $('#forecast').textContent='Không chạy được mô phỏng. Hãy thử lại.'
      cancelTrials()
    }
    job.postMessage({profile:p,origin:s,actions,horizon,fixed})
  }
  function goal(){
    dialog('Tuần này của bạn',weekly(t))
    const key='week:'+records.current+':'+t.l.at
    restoreForm('weekGoal',key)
    const done=$<HTMLInputElement>('[name=done]')
    const result=$<HTMLSelectElement>('[name=result]')
    result.onchange=()=>{done.checked=result.value==='2'}
    done.onchange=()=>{result.value=done.checked?'2':'0'}
    $<HTMLFormElement>('#weekGoal').onsubmit=e=>{
      e.preventDefault()
      if(!t.l.goals.some(g=>g.at===t.l.at)&&t.l.goals.length>=5000)return problem(Error('Đã đủ 5.000 ghi chú.'))
      const task=val('task').trim()
      if(!task)return problem(Error('Hãy ghi một việc bạn muốn làm.'))
      const item={at:t.l.at,task,done:checked('done'),note:val('note').trim(),due:val('due'),question:val('question'),
        expected:val('expected'),result:num('result'),created:t.l.goals.find(g=>g.at===t.l.at)?.created??Date.now()}
      drafts.delete(key)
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
  modal.addEventListener('invalid',e=>{
    const input=e.target as HTMLElement
    let parent=input.closest('details')
    while(parent){parent.open=true;parent=parent.parentElement?.closest('details')??null}
  },true)
  function form(){
    dialog('Tạo nhân vật',editor(draft))
    const form=restoreForm('createBio','bio')
    form.oninput=e=>{
      drafts.set('bio',form)
      const label=(e.target as HTMLElement).closest('label')?.querySelector('small[data-origin]')
      if(label)label.textContent='Bạn đã sửa'
      updateEditor(draft)
    }

    form.onsubmit=e=>{
      e.preventDefault()
      try{
        book.add(fresh(readBio(draft),true))
        drafts.delete('bio')
        intro=''
        switchLife(records.current)
      }catch(error){
        $('#formNote').textContent=(error as Error).message
        $('#formNote').scrollIntoView({block:'center'})
      }
    }
  }
  function download(data=JSON.stringify(records)){
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
    link.download='Life-Sandbox.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  }
  function openMenu(){
    dialog('Cuộc đời của bạn',menu(records.lives,records.current))
    if(book.original){
      $('#loadLife').insertAdjacentHTML('afterend','<p>Bản cũ dùng luật 3.0 hoặc 4.0. Luật 4.1 bổ sung ký ức, điều kiện từng nhánh và cách tính thiếu trước lương.</p>'+btn('original','Tải dữ liệu gốc','Download'))
    }
    const file=$<HTMLInputElement>('#loadLife')
    file.onchange=async()=>{
      const f=file.files?.[0]
      if(!f)return
      try{
        if(f.size>8000000)throw Error('Tệp vượt 8 MB.')
        const stash=decode(await f.text())
        backup=stash
        const chosen=stash.lives[stash.current]
        dialog('Nhập bản sao','<p>'+stash.lives.length+' cuộc đời trong tệp. Thêm '+esc(chosen.bio.name)+' với '+chosen.steps.length+' quyết định và '+chosen.goals.length+' ghi chú vào thư viện.</p><small>Luật gốc '+(chosen.bio.rules??'3.0 / 4.0')+' · Tính lại theo luật 4.1, kết quả có thể đổi.</small>'+btn('confirmImport','Thêm vào thư viện','Plus','primary'))
      }catch(error){
        const reason=error instanceof SyntaxError?'Tệp JSON bị thiếu hoặc sai định dạng.':f.size>8000000?'Tệp vượt 8 MB.':'Kiểm tra hồ sơ, mốc cha, bước trùng và việc tuần trong tệp.'
        problem(Error(reason+' Chọn lại bản sao Life Sandbox 3.0–4.1.'))
      }
    }
  }
  function handle(go:string):void{
    const [key,arg]=go.split(':')
    switch(key){
      case 'confirmImport':
        if(!backup)return
        book.add(backup.lives[backup.current])
        backup=undefined
        return switchLife(records.current)
      case 'life':if(visit==='twins')return refresh()
        host.scrollTop=0
        $('#s-side').scrollTop=0
        return
      case 'demo':book.add(fresh());return switchLife(records.current)
      case 'sample':{
        const examples=['Mình 20 tuổi, có 15 triệu tiết kiệm. Mình phân vân giữa tiếp tục học và làm game.',
          'Mình 28 tuổi, đã kết hôn. Mình phân vân giữa ở lại Hà Nội và chuyển vào Đà Nẵng.',
          'Mình đang đi làm. Mình phân vân giữa chăm bố mẹ và nhận thêm việc.']
        intro=examples[+arg]
        $<HTMLTextAreaElement>('[name=intro]').value=intro
        return
      }
      case 'angles':return dialog('Góc nhìn','<div class="s-grid">'+
        btn('town',visit==='town'?'Về cảnh chính':'Dạo phố','Route')+btn('camera',inside?'Về cảnh chính':'Xem nhà','House')+
        btn('tour',tour?'Dừng xem':'Xem một ngày','Clapperboard')+btn('pause',paused?'Chuyển động':'Dừng chuyển động',paused?'Play':'Pause')+
        btn('eco',scene?.settings.eco?'Đồ họa chi tiết':'Đồ họa nhẹ','Sun')+btn('audio',sound.on()?'Tắt tiếng biển':'Bật tiếng biển','Waves')+'</div>')
      case 'eco':scene?.economy(!scene.settings.eco);return modal.close()
      case 'audio':sound.toggle();return modal.close()
      case 'review':t.l.at=+arg;refresh();return goal()
      case 'revise':
        dialog('Thử giả định mới','<p>Tạo một tháng theo nhịp hiện tại. Điền lại các điều kiện riêng từ tháng này. Mốc trước vẫn được giữ.</p>'+termsFields('edit',{},true)+btn('apply','Thử một tháng','GitBranch','primary'))
        return
      case 'apply':t.choose('normal',readTerms('edit',true));return refresh()
      case 'grow':
      case 'shrink':
        treeZoom+=key==='grow'?.15:-.15
        return showTree(selected)
      case 'compareNow':{
        const parent=t.l.steps[t.l.at-1].parent
        const others=t.children[parent].filter(id=>id!==t.l.at)
        pair=[t.l.at,others.includes(leftBranch)?leftBranch:others.at(-1)!]
        return handle('versus')
      }
      case 'changePair':
        if(pair){pinned=pair[0];showTree(pair[1])}
        return
      case 'align':
        if(pair){
          const n=Math.min(...pair.map(i=>t.nodes[i].n))
          pair=[t.ancestry(pair[0])[n],t.ancestry(pair[1])[n]]
          return handle('versus')
        }
        return
      case 'swap':pair?.reverse();return handle('versus')
      case 'close':cancelTrials();return modal.close()
      case 'weekly':return goal()
      case 'predict':
        dialog('Thử 200 tương lai',prediction(t))
        duplicate()
        modal.onchange=()=>{
          cancelTrials()
          duplicate()
          $('#problem').textContent=''
          $('#forecast').textContent=''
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
        host.scrollTop=0
        $('#s-side').innerHTML=twins(t,...pair)
        $('#s-side').scrollTop=0
        return
      case 'versus':if(pair)dialog('Hai hướng đi',comparison(t,...pair));return
      case 'return':return refresh()
      case 'menu':return openMenu()
      case 'original':if(book.original)download(book.original);return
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
        return dialog('Để nhân vật tự chọn','<p>'+esc(event.title)+'</p><p>Tự cân bằng theo trạng thái hiện tại. Đi tiếp một tháng với lựa chọn sau.</p>'+btn('act:'+next,esc(label(p,next)),'Play','primary'))
      }
      case 'prev':leftBranch=t.l.at;t.l.at=t.l.steps[t.l.at-1].parent;return refresh()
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
      case 'new':return drafts.has('bio')?form():handle('backIntro')
      case 'backIntro':
        drafts.delete('bio')
        dialog('Tạo cuộc đời',introduction(intro))
        $<HTMLTextAreaElement>('[name=intro]').oninput=()=>{intro=val('intro')}
        return
      case 'clone':
        drafts.delete('bio')
        draft=structuredClone(p)
        intro=p.source??''
        return form()
      case 'manual':
      case 'parse':
        intro=val('intro')
        draft=key==='parse'?parseLife(intro,starter()):starter()
        return form()
    }
  }
  let lastChoice=-Infinity,lastX=0,lastY=0
  host.onclick=e=>{
    if((e.target as Element).closest('a[href^="?"]')&&!navigator.onLine){
      e.preventDefault()
      return problem(Error('Đang ngoại tuyến. Kết nối lại rồi chạm lại vào công cụ. Bạn vẫn có thể chơi tiếp ở đây.'))
    }
    const go=(e.target as Element).closest<HTMLElement>('[data-go]')?.dataset.go
    if(go)try{
      if(modal.open&&['town','camera','tour','pause'].includes(go))modal.close()
      if(go.startsWith('act:')){
        if(e.detail>0&&e.timeStamp-lastChoice<300&&Math.hypot(e.clientX-lastX,e.clientY-lastY)<28)return
        lastX=e.clientX
        lastY=e.clientY
        lastChoice=e.timeStamp
      }
      handle(go)
    }catch(error){problem(error)}
  }
  refresh()
  return {dispatch:null,start:(value?:ReturnType<typeof world>)=>{
    scene=value
    if(scene){
      scene.settings.reduced=false
      camera()
      frame=requestAnimationFrame(draw)
    }
  },dispose:()=>{viewport?.removeEventListener('resize',resizeSheet);cancelTrials();cancelAnimationFrame(frame);sound.dispose();scene?.dispose()}}
}
