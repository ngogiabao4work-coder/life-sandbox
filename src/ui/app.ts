import {ZodError} from 'zod'
import {missingSession,type latestRepair} from '../engine/deadlines.ts'
import {config,eventSchema,type Config,model} from '../domain/state.ts'
import {example,saturday} from '../domain/sample.ts'
import {stamp,hours} from '../domain/calendar.ts'
import {applyEvent,firstDifference,freeze,schedule,type Plan} from '../engine/schedule.ts'
import {create,descendants,fork,fresh,lineage,titles,validate,type Library,type Profile,type Branch} from '../engine/branches.ts'
import {adapt,median,commit,review,result,coverage,unique,parseLog,type Session} from '../engine/feedback.ts'
import {budget,breakEven,project} from '../engine/cashflow.ts'
import {trace,type Experiment,type experiment} from '../engine/monteCarlo.ts'
import type {solve} from '../engine/solver.ts'
import {load,openLocal,save,readFile} from '../storage/local.ts'
import {download,ics,csv} from '../adapters/export.ts'
import {btn,check,checked,field,esc,form,money,num,select,val,$,table,icon,planName,message} from './components.ts'
import {toolbox,help,weekList} from './agenda.ts'
import {moments,reel,progressView,customize} from './story.ts'
import {hud,controls,timeline,mount,distribution} from './shell.ts'
import {edit,eventForm,readEdit,parseTime,readEvent,updateSlots} from './edit.ts'
import {compare,weekView,goal,explain,solutions} from './compare.ts'
import {budgetNames,cardView,finances,report,riskForm} from './reports.ts'
import type {world} from '../scene/world.ts'

export async function application(){
  mount()
  let db:IDBDatabase|undefined,rev=0,lib:Library=fresh(),scene:ReturnType<typeof world>|undefined
  let pending=Promise.resolve(),timer=0,runId=0,worker:Worker|undefined
  const past:Library[]=[],future:Library[]=[]
  let r:Plan,b:Branch,h:Profile,t=0,week=0,running=true,speed=1,mode=0
  let selected:string[]=[],candidate:Library|undefined,logs:Session[]=[]
  let visible:Plan,peer:Plan|undefined
  const previews=new Map<string,Plan>()
  function atCursor(branch:Branch){
    const ref=branch.p.events.some(e=>e.observedAt>t)?lineage(h.list,branch,t):branch
    if(!previews.has(ref.id))previews.set(ref.id,schedule(ref.p))
    return previews.get(ref.id)!
  }
  let solved:ReturnType<typeof solve>,input:Config,limit=250000
  let params:Experiment,data:ReturnType<typeof experiment>,trialBranches:Branch[]=[]
  let paused:(()=>void)|undefined
  const cash=(n:number)=>money(n,lib.kilo)
  function notify(msg:string){
    clearTimeout(timer)
    $('#toast').textContent=msg
    timer=window.setTimeout(()=>$('#toast').textContent='',4000)
  }
  function error(e:unknown){
    if(e instanceof ZodError){
      const issue=e.issues[0]
      notify('Kiểm tra '+issue.path.join('.')+' · '+issue.message)
    }else notify(String(e).replace('Error: ','').slice(0,260))
  }
  function failed(e:unknown){
    $('#banner').innerHTML=esc(e)+' '+btn('backup','Xuất cứu hộ')+btn('reload','Tải lại')
  }
  let recovered=false
  try{
    db=await openLocal()
    const saved=await load(db)
    lib=saved.lib
    rev=saved.rev
    recovered=!!saved.recovered
    if(recovered)failed('Bản mới nhất bị lỗi. Đã phục hồi mốc trước. Thay đổi tiếp theo sẽ lưu từ mốc này.')
  }catch{db=undefined;failed('Chưa đọc được bản lưu. Đang dùng bộ nhớ tạm.')}
  function persist(purge=false){
    if(!db)return
    const snap=structuredClone(lib)
    pending=pending.then(async()=>{
      rev=await save(db!,snap,rev,purge,recovered)
      recovered=false
      $('#banner').replaceChildren()
    }).catch(failed)
  }
  function stop(){
    runId++
    worker?.terminate()
    worker=undefined
  }
  let story:number[]=[],sceneIndex=0,elapsed=0
  function endStory(){
    story=[]
    $('#film').hidden=true
    $('#stage').classList.remove('cinema')
  }
  function frameAt(index:number,playing:boolean){
    sceneIndex=Math.max(0,Math.min(story.length-1,index))
    elapsed=0
    jump(story[sceneIndex])
    play(playing&&sceneIndex<story.length-1)
    $('#film').innerHTML=reel(sceneIndex,story.length,week,running)
  }
  function close(){
    endStory()
    stop()
    $('#info').inert=false
    $('#panel').hidden=true
    $('article').replaceChildren()
    document.querySelectorAll('.tool').forEach(el=>el.classList.remove('active'))
  }
  function play(v:boolean){
    running=v
    controls(v,speed)
  }
  function show(title:string,body:string,tab=''){
    $('#toast').textContent=''
    close()
    if($('#app').classList.contains('focused'))setFocusMode(false)
    play(false)
    $('#panel').hidden=false
    $('#info').inert=true
    $('h2').textContent=title
    $('article').innerHTML=body
    $('article').scrollTop=0
    document.querySelectorAll<HTMLElement>('.tool').forEach(el=>el.classList.toggle('active',el.dataset.go===tab))
    $('#panel button').focus({preventScroll:true})
  }
  function jump(time:number){
    t=Math.max(r.start,Math.min(r.end,time))
    week=Math.min(r.p.weeks-1,r.weeks.findLastIndex(a=>a<=t))
    visible=atCursor(b)
    const other=mode===3?comparing().find(x=>x.id!==b.id&&x.p.date===r.p.date&&x.p.weeks===r.p.weeks&&x.p.zone===r.p.zone):undefined
    peer=other?atCursor(other):undefined
    timeline(visible,t,cash,other&&peer?{name:b.name,other:other.name,plan:peer}:undefined,scene?.settings.weather)
    const commit=$<HTMLButtonElement>('#info .commit')
    if(r.valid)commit.innerHTML=icon('CalendarCheck')+(card()?'Xem nhật ký tuần ':'Chốt kế hoạch tuần ')+(week+1)
    $('#future').textContent=visible===r?'':'Đang tua trước khi biết tin. Bảng này dự phóng cả kỳ sau biến cố.'
    scene?.render(visible,t,true,peer)
  }
  function refresh(first=false){
    close()
    $('#app').classList.remove('focused')
    h=lib.profiles.find(v=>v.id===lib.active)!
    b=h.list.find(v=>v.id===h.selected)!
    r=schedule(b.p)
    previews.clear()
    previews.set(b.id,r)
    hud(h,b,r,cash,mode)
    controls(running,speed)
    jump(first?r.tasks.find(v=>v.kind==='study')?.a??r.start:t)
    $<HTMLButtonElement>('[data-go=undo]').disabled=!past.length
    $<HTMLButtonElement>('[data-go=redo]').disabled=!future.length
  }
  function change(fn:(profile:Profile,draft:Library)=>void,purge=false,first=false){
    const next=structuredClone(lib)
    fn(next.profiles.find(v=>v.id===lib.active)!,next)
    const valid=validate(next)
    if(purge){past.length=0;logs=[];candidate=undefined;trialBranches=[];paused=undefined}
    else {past.push(lib);if(past.length>30)past.shift()}
    future.length=0
    lib=valid
    persist(purge)
    refresh(first)
  }
  function branch(name:string,p:Config,parent=b){
    change(x=>fork(x,parent,name,p))
  }
  function comparing(){
    const custom=h.list.filter(x=>selected.includes(x.id))
    if(custom.length>=2)return custom.slice(0,3)
    return [...new Set([h.list[0],h.list[1],b,h.list[2]].filter(Boolean))].slice(0,3)
  }
  function launch<T>(mode:string,input:Config|Experiment|Plan,finish:(out:T)=>void){
    show('Đang tính','<progress aria-label="Tiến độ" max="1" value="0"></progress><div class="row">'+btn('pause','Tạm ngưng','Pause')+btn('cancel','Hủy','X')+'</div>')
    const id=++runId
    paused=()=>launch(mode,input,finish)
    worker=new Worker(new URL('../workers/simulation.worker.ts',import.meta.url),{type:'module'})
    worker.onmessage=({data:m})=>{
      if(m.id!==runId)return
      if(m.value!==undefined){$<HTMLProgressElement>('progress').value=m.value;return}
      stop()
      if(m.error){close();error(m.error);return}
      finish(m.result)
    }
    worker.onerror=()=>{if(id===runId){close();notify('Lỗi bộ tính. Mở lại để thử.')} }
    worker.postMessage({mode,id,input,limit,budget:b.budget})
  }
  function search(){
    launch<ReturnType<typeof solve>>('solve',input,v=>{
      solved=v
      show(v.options.length?'Lịch phù hợp':'Kiểm tra điều kiện',solutions({...r,p:input},v,cash),'solve')
    })
  }
  function runRisk(five:boolean,repair:boolean){
    trialBranches=comparing()
    if(trialBranches.some(x=>x.p.events.some(e=>e.eventId==='sat')))throw Error('Chọn các nhánh trước biến cố thứ Bảy.')
    if(trialBranches.some(x=>x.p.zone!==r.p.zone||x.p.date!==r.p.date||x.p.weeks!==r.p.weeks)){
      throw Error('Chọn các lịch cùng ngày bắt đầu, số tuần và múi giờ trong Quản lý nhánh.')
    }
    const event=saturday(r.p)
    if(!five){
      event.cost=num('cost');event.delay=num('delay')
      event.end=event.effectiveAt+num('lost')
    }
    params={plans:trialBranches.map(x=>schedule(x.p)),count:five?5:[500,2000,10000,20000][num('count')],
      repair,seed:five?r.p.seed:num('seed'),prob:five?.2:num('prob')/100,event:eventSchema.parse(event),
      budgets:trialBranches.map(x=>x.budget),horizon:!five&&checked('long')?15:0,
      variation:!five&&checked('long')?num('variation')/100:0}
    launch<ReturnType<typeof experiment>>('mc',params,v=>{
      data=v
      show('Kết quả ghép cặp',report(data,params,trialBranches.map(x=>x.name),cash),'risk')
    })
  }
  function preview(x:Library,note:string){
    candidate=validate(x)
    show('Kiểm tra trước khi thay thế','<p>'+esc(note)+'</p>'+candidate.profiles.map(v=>'<p>'+esc(v.name)+' · '+v.list.length+' nhánh · '+v.cards.length+' tuần</p>').join('')+
      btn('restore','Thay bằng bản này','History','wide primary')+btn('close','Hủy',undefined,'wide'))
  }
  function card(){return h.cards.find(c=>c.branch===b.id&&c.week===week)}
  function reference(){
    const valid=h.cards.filter(c=>c.branch===b.id&&c.week<=week&&c.reviews.at(-1)?.coverage===100&&result(c))
      .sort((x,y)=>x.week-y.week).slice(-4)
    if(valid.length<4)return
    const actual=valid.map(c=>result(c)!.actual)
    return {valid,minutes:Math.floor(median(actual)/b.p.block)*b.p.block}
  }
  function weekButtons(){
    return '<div class="weekStrip" aria-label="Chọn tuần">'+r.weeks.slice(0,-1).map((_,i)=>{
      const saved=h.cards.find(c=>c.branch===b.id&&c.week===i)
      const note=saved?(saved.reviews.length?' · Đã ghi thực tế':' · Đã chốt'):''
      return btn('review:'+i,'T'+(i+1),undefined,(i===week?'chosen ':'')+(saved?'saved':''),'Tuần '+(i+1)+note)
    }).join('')+'</div>'
  }
  function setFocusMode(full:boolean){
    $('#app').classList.toggle('focused',full)
    const control=$('[data-go=focus]')
    control.innerHTML=icon(full?'Minimize':'Maximize')
    control.title=full?'Hiện bảng kế hoạch':'Xem toàn cảnh'
    control.setAttribute('aria-label',control.title)
  }
  async function go(action:string){
    const [key,arg,extra]=action.split(':'),n=Number(arg),p=b.p
    const byId=(id:string)=>h.list.find(x=>x.id===id)!
    const toggle=(list:number[])=>list.includes(n)?list.filter(t=>t!==n):[...list,n].sort((x,y)=>x-y)
    if(story.length&&!['filmPlay','frame','endFilm','play'].includes(key)){
      endStory()
      play(false)
    }
    switch(key){
      case 'today':{
        close()
        const now=Math.floor(Date.now()/60000)
        jump(now)
        if(now<r.start||now>=r.end)notify(now<r.start?'Lịch chưa bắt đầu. Đang xem ngày đầu tiên.':'Đã qua hạn. Đang xem cuối kỳ.')
        else return go('schedule')
        return
      }
      case 'personal':{
        const sample=example()
        const draft=example(true)
        draft.title=''
        draft.free=sample.free
        draft.need=sample.need
        draft.reserve=sample.reserve
        draft.minimum=sample.minimum
        draft.pay=sample.pay
        const body=edit(draft).replace('id="edit"','id="personalPlan"').replace('Xem phương án mới','Tạo và tìm lịch')
        show('Tạo lịch của bạn',body)
        $('.editorFields').insertAdjacentHTML('afterbegin','<p class="hint">Điền tên việc và sửa các con số mẫu. Lịch mới bắt đầu từ thứ Hai. Bạn có thể đổi ngày bên dưới.</p>')
        return
      }
      case 'film':
        close()
        story=moments(r,week)
        $('#stage').classList.add('cinema')
        $('#film').hidden=false
        frameAt(0,!scene?.settings.reduced)
        return
      case 'filmPlay':
        if(sceneIndex===story.length-1)frameAt(0,true)
        else{
          play(!running)
          $('#film').innerHTML=reel(sceneIndex,story.length,week,running)
        }
        return
      case 'frame':frameAt(sceneIndex+n,running);return
      case 'endFilm':endStory();play(false);return
      case 'progress':
        show('Vườn tiến độ',progressView(visible,t,cash))
        return
      case 'outfit':
        show('Nhân vật và thời tiết',customize(scene?.settings.outfit??0,scene?.settings.weather??0))
        return
      case 'sky':case 'coat':{
        if(!scene)return
        if(key==='sky')scene.settings.weather=n
        else scene.settings.outfit=n
        try{localStorage.setItem('life-appearance',scene.settings.outfit+','+scene.settings.weather)}
        catch{notify('Tùy chỉnh chỉ dùng trong phiên này.')}
        jump(t)
        if(innerWidth<=880){close();return}
        return go('outfit')
      }
      case 'pet':{
        const next=r.tasks.find(task=>task.kind==='spare'&&task.a>t)
        show('Nghỉ cùng mèo',next?'<p>Khoảng dự phòng tiếp theo bắt đầu '+stamp(next.a,p.zone)+' và dài '+hours(next.b-next.a)+'.</p>'+
          btn('jump:'+next.a,'Tua đến khoảng này','Clock3','wide primary'):
          '<p>Lịch còn lại chưa có giờ dự phòng. Bạn có thể thử giảm số ca hoặc thêm giờ rảnh.</p>'+btn('edit','Sửa lịch','Pencil','wide'))
        return
      }
      case 'close':case 'cancel':close();return
      case 'toolbox':show('Công cụ',toolbox(),'toolbox');return
      case 'help':show('Bắt đầu với Life Sandbox',help(r));return
      case 'weeks':show('Chọn tuần',weekList(r,week));return
      case 'moveWeek':{
        const next=Math.max(0,Math.min(p.weeks-1,week+n))
        return go('jump:'+(r.tasks.find(t=>t.a>=r.weeks[next]&&t.a<r.weeks[next+1])?.a??r.weeks[next]))
      }
      case 'day':{
        if(stamp(t,p.zone,'date')===stamp(n,p.zone,'date'))return go('schedule')
        close()
        jump(n)
        return
      }
      case 'focus':{
        close()
        setFocusMode(!$('#app').classList.contains('focused'))
        return
      }
      case 'play':if(story.length)return go('filmPlay');close();if(t>=r.end)jump(r.start);play(!running);return
      case 'speed':speed=speed===1?10:speed===10?100:1;play(running);return
      case 'prev':case 'next':case 'jump':
        close();play(false)
        jump(key==='prev'?r.tasks.findLast(s=>s.a<Math.floor(t))?.a??r.start:key==='next'?r.tasks.find(s=>s.a>t)?.a??r.end:n)
        return
      case 'time':show('Tua đến',form('time',field('date','Thời gian · '+esc(p.zone),stamp(t,p.zone,'input'),'datetime-local'),'Tua')+
        '<div class="row">'+[-10080,-1440,-60,60,1440,10080].map(v=>btn('jump:'+(Math.floor(t)+v),(v>0?'+':'−')+({60:'1 giờ',1440:'1 ngày',10080:'1 tuần'}[Math.abs(v)]))).join('')+'</div>'+btn('fork','Tách tại đây','GitBranch','wide'));return
      case 'camera':case 'home':
        mode=key==='home'?0:(mode+1)%4
        if(mode===3&&!comparing().some(x=>x.id!==b.id&&x.p.date===p.date&&x.p.weeks===p.weeks&&x.p.zone===p.zone)){
          mode=0
          notify('Đối chiếu cần hai lịch cùng ngày, múi giờ và số tuần.')
        }
        if(scene){scene.settings.mode=mode;scene.reset()}
        hud(h,b,r,cash,mode)
        if($('#app').classList.contains('focused'))setFocusMode(true)
        jump(t);return
      case 'undo':case 'redo':{
        const from=key==='undo'?past:future,to=key==='undo'?future:past
        if(from.length){to.push(lib);lib=from.pop()!;persist();refresh()}
        return
      }
      case 'pick':case 'diff':{
        const diff=key==='diff'?firstDifference(schedule(comparing()[0].p),schedule(byId(arg).p)):undefined
        if(b.id!==arg)change(x=>x.selected=arg)
        else close()
        if(diff!==undefined)jump(diff)
        return
      }
      case 'branches':
        show('Quản lý nhánh',form('choose',h.list.map(v=>`<div class="row spread">
          ${check('c'+v.id,esc(planName(v.name)),comparing().includes(v))}
          ${btn('pick:'+v.id,v===b?'Đang xem':'Mở')}${v.parent?btn('remove:'+v.id,'','Trash2','','Xóa nhánh'):''}</div>
          <small>${v.parent?'Từ '+esc(byId(v.parent).name)+' · '+stamp(v.at,v.p.zone):'Gốc'}</small>`).join(''),'So sánh các nhánh đã chọn')+
          form('rename',field('name','Tên nhánh đang xem',b.name,'text','required'),'Đổi tên')+btn('fork','Rẽ nhánh','GitBranch','wide'));return
      case 'remove':{
        const ids=descendants(h,arg)
        show('Xóa cây nhánh','<p>'+h.list.filter(v=>ids.has(v.id)).map(v=>esc(v.name)).join(' · ')+' và '+h.cards.filter(c=>ids.has(c.branch)).length+' bản chốt. Có thể hoàn tác.</p>'+btn('drop:'+arg,'Xác nhận xóa','Trash2','wide warn'));return
      }
      case 'drop':change(x=>{
        const ids=descendants(h,arg)
        x.list=x.list.filter(v=>!ids.has(v.id));x.cards=x.cards.filter(c=>!ids.has(c.branch))
        if(ids.has(x.selected))x.selected='A'
      });return
      case 'fork':show('Rẽ nhánh',form('fork',field('name','Tên nhánh mới','Giả định '+(h.list.length+1),'text')+
        field('split','Mốc tách',stamp(t,p.zone,'input'),'datetime-local')+check('lock','Khóa buổi đã bắt đầu trước mốc này',true),'Tạo nhánh'));return
      case 'schedule':case 'week':
        if(key==='week')jump(r.weeks[n])
        show('Lịch · '+planName(b.name),weekView(r,week,cash),'schedule');return
      case 'shift':case 'lock':
        if(key==='shift'&&p.locks.includes(n))throw Error('Mở khóa ca này trước.')
        const before=r
        branch((key==='shift'?'Đổi ca ':'Đổi khóa ')+stamp(n,p.zone,'short'),
          key==='shift'?{...p,shifts:toggle(p.shifts)}:{...p,locks:toggle(p.locks)})
        await go('schedule')
        if(key==='shift'){
          const payDiff=r.income-before.income
          const text='Cả kỳ '+(payDiff<0?'giảm ':'tăng ')+cash(Math.abs(payDiff))+
            ' thu nhập. '+(r.valid?'Còn '+hours(r.buffer)+' dự phòng.':message(r,cash))
          $('article').insertAdjacentHTML('afterbegin','<div class="state '+(r.valid?'':'warn')+'">'+text+'</div>')
        }
        return
      case 'compare':show('So sánh cùng thời điểm',compare(comparing(),t,cash,atCursor),'compare');return
      case 'split':
        close()
        if(!comparing().includes(b))await go('pick:'+comparing()[0].id)
        mode=2
        return go('camera')
      case 'latest':launch<ReturnType<typeof latestRepair>>('latest',r,out=>{
        const label=out.limited?'Chưa kết luận trong giới hạn tính':out.at===null?'Đã hết cách sửa trong các buổi còn lại.':
          'Muộn nhất tại đầu buổi '+stamp(out.at,p.zone)+'.'
        show('Khi nào phải đổi?', '<p>'+label+'</p><p>Giữ lịch hiện tại tới mốc xét, chỉ đổi ca chưa bắt đầu. Xét ở ranh giới từng buổi.</p>'+
          (!out.limited&&out.until!==null&&out.at!==null?'<p>Nếu chờ đến '+stamp(out.until,p.zone)+', lịch đã hết cách sửa với điều kiện này.</p>':'')+
          (out.at!==null&&!out.limited?btn('jump:'+out.at,'Tua tới mốc','Clock3','wide')+
            btn('rescue:'+out.at,'Khóa đến mốc này và tìm lịch','Target','wide primary'):'')+
          btn('solve','Tìm từ mốc khóa hiện tại','Target','wide'))
      });return
      case 'rescue':{
        branch('Đợi đến '+stamp(n,p.zone),freeze(r,n))
        jump(n)
        input=b.p
        limit=250000
        search()
        return
      }
      case 'why':{
        const detail=b.parent?missingSession(schedule(byId(b.parent).p),p):undefined
        const affected=detail?.affected
        const note=affected?'<p>Buổi đầu bị vướng · '+stamp(affected.a,p.zone)+' – '+stamp(affected.b,p.zone,'time')+
          (detail.earlier?'. Biết tin muộn. Nếu biết ngay khi sự kiện xảy ra, giữ ca và dời bài thì còn '+hours(detail.earlier.buffer)+' dự phòng.':'')+'</p>':''
        show('Vì sao?',note+distribution(r)+explain(r,cash,t,arg));return
      }
      case 'edit':case 'relax':show('Lịch và mục tiêu',edit(key==='relax'?input:p));return
      case 'shock':{
        play(false)
        const e=saturday(p),before=r
        branch('Mất sáng thứ Bảy',applyEvent(r,e))
        jump(e.effectiveAt)
        notify(stamp(t,p.zone)+' · Dự phòng '+hours(before.buffer)+' → '+hours(r.buffer))
        return
      }
      case 'events':show('Thử biến cố',eventForm(p),'events');return
      case 'solve':show('Tìm lịch theo mục tiêu',goal(r),'solve');return
      case 'quickSolve':
        input=p
        limit=250000
        search()
        return
      case 'more':limit*=2;search();return
      case 'accept':{
        const plan=[...solved.options,...solved.alternatives][n]
        const existing=h.list.find(x=>JSON.stringify(x.p)===JSON.stringify(plan.p))
        if(existing&&JSON.stringify(existing.budget)===JSON.stringify(b.budget))await go('pick:'+existing.id)
        else branch('Gợi ý · '+plan.jobs.length+' ca',plan.p)
        return
      }
      case 'pause':show('Đã tạm ngưng','<p>Tiếp tục sẽ chạy lại cùng đầu vào và seed.</p>'+btn('resume','Tiếp tục','Play'));return
      case 'resume':paused?.();return
      case 'risk':show('Thử nhiều tình huống',riskForm(r,comparing()),'toolbox');return
      case 'five':case 'repair':runRisk(true,key==='repair');return
      case 'path':{
        const i=Number(extra),hit=data.outcomes[i]
        const plan=hit?data.shock[n]:params.plans[n]
        const log=trace(params,plan,n,i)
        show('Lượt '+(i+1)+' · '+trialBranches[n].name,
          '<p>'+(hit?'Có biến cố':'Giữ lịch')+' · tiền công thực nhận trong kỳ '+cash(plan.income)+'.</p>'+
          table(['Năm','Đổi lương so với gốc','Số dư cuối năm'],log.map((x,k)=>[k+1,(x.factor*100).toFixed(2)+'%',cash(x.balance)]))+
          btn('trial:'+n+':'+i,'Xem lịch ngắn hạn','CalendarDays','wide')+btn('results','Về kết quả','ArrowLeftRight','wide'))
        return
      }
      case 'results':show('Kết quả ghép cặp',report(data,params,trialBranches.map(x=>x.name),cash),'risk');return
      case 'trial':{
        const hit=extra==='hit'||data.outcomes[Number(extra)]
        const plan=hit?data.shock[n]:params.plans[n]
        branch('Thử '+(hit?'mất buổi':'giữ lịch'),plan.p,trialBranches[n])
        jump(params.event.effectiveAt)
        return go('why')
      }
      case 'reproduce':download('life-run.json',JSON.stringify({model,...params,rows:data.rows,pairs:data.pairs,
        plans:params.plans.map(x=>({...x.p,title:'Mục tiêu',product:'',source:'Bản tái hiện',events:x.p.events.map(e=>({...e,label:'Biến cố',source:'Giả định'}))}))}));return
      case 'csv':download('so-sanh.csv',csv(comparing().map(v=>schedule(v.p))));return
      case 'cash':show('Dòng tiền · '+b.name,finances(b,h.list[0],cash),'cash');return
      case 'liquidity':{
        limit=250000
        launch<{limited:boolean,plan?:Plan}>('cash',r,({limited,plan})=>{
          const title=limited?'Chưa kết luận tối ưu':plan?'Ít ca nhất để tránh âm':'Không có lịch thỏa mọi mốc'
          const details=plan?
            '<p>'+plan.jobs.length+' ca gồm '+plan.p.shifts.length+' ca từ mốc khóa. Đáy '+cash(project(plan,b.budget).low)+
            ' · dư '+hours(plan.buffer)+'.</p>'+plan.jobs.filter(t=>t.a>=plan.p.cut).map(t=>'<small>'+stamp(t.a,p.zone)+' → nhận '+stamp(t.paidAt,p.zone)+'</small>').join('')+btn('cashpick','Mở lịch thành nhánh','GitBranch','wide primary'):
            '<p>Chưa tìm được cách nhận đủ tiền đúng lúc. Kiểm tra số dư đầu kỳ, ngày trả công và khoản chi trước ca đầu tiên.</p>'
          if(plan)input=plan.p
          show(title,'<p>Giữ mục tiêu giờ, dự phòng, thu tối thiểu và số dư từ 0 ₫ sau từng giao dịch trong '+b.budget.months+' tháng.</p>'+details+btn('cash','Về dòng tiền','Wallet','wide'))
        })
        return
      }
      case 'cashpick':branch('Giữ số dư không âm',input);return go('cash')
      case 'years':change(x=>fork(x,b,b.name.split(' · ')[0]+' · '+n+' năm',p).budget={...b.budget,months:n*12});return go('cash')
      case 'salary':change(x=>fork(x,b,'Thử lương '+cash(n),p).budget={...b.budget,[b.budget.study+b.budget.lag?'after':'salary']:n});return go('cash')
      case 'month':$<HTMLDetailsElement>('#breakdown').open=true;$('#m'+n).scrollIntoView({block:'center'});return
      case 'review':{
        if(arg)jump(r.weeks[n])
        const c=card()
        const sample=c??commit(r,b.id,week,'Dời vào dự phòng, rồi xét lại ca chưa khóa.','Tính lại nếu dự phòng dưới '+hours(p.reserve))
        const history=reference()
        const hint=history&&week+1<p.weeks?'<h3>Thử theo lịch sử</h3><p>4 tuần có đủ dữ liệu đến tuần '+(week+1)+' · '+history.valid.map(v=>hours(result(v)!.actual)).join(', ')+
          '. Trung vị làm tròn xuống theo khối · '+hours(history.minutes)+'. Mục tiêu toàn kỳ giữ nguyên.</p>'+btn('median','Giới hạn giờ bài tuần tới','GitBranch','wide'):''
        show(c?'Nhật ký tuần':'Kế hoạch 7 ngày',weekButtons()+cardView(r,sample,cash,h.logs,!!c)+hint,'review')
        $('.weekStrip .chosen').scrollIntoView({block:'nearest',inline:'center'})
        return
      }
      case 'ics':download('tuan-'+(week+1)+'.ics',ics(card()!,p.title));return
      case 'median':{
        let cap=reference()!.minutes
        const a=r.weeks[week+1],end=r.weeks[week+2]
        const events=[...p.events]
        for(const task of r.tasks.filter(t=>t.kind==='study'&&t.a>=a&&t.b<=end)){
          const keep=Math.min(cap,task.b-task.a)
          cap-=keep
          if(task.a+keep<task.b)events.push({...saturday(p),eventId:crypto.randomUUID(),label:'Giới hạn theo lịch sử',
            observedAt:a,effectiveAt:task.a+keep,end:task.b,scope:'branch'})
        }
        branch('Thử theo trung vị',{...freeze(r,a),events})
        jump(a)
        return go('schedule')
      }
      case 'adapt':{
        const c=card()!
        const next=adapt(r,c)
        if(next.block!==p.block){
          show('Khối phút thay đổi','<p>Giờ thực tế để lại phần việc lẻ. Đổi từ '+p.block+' thành '+next.block+
            ' phút cho nhánh mới có thể tận dụng thêm các khe ngắn.</p>'+btn('adaptBlock','Đồng ý và tính lại','GitBranch','wide')+btn('review','Về nhật ký','NotebookPen','wide'))
          return
        }
        return go('adaptBlock')
      }
      case 'adaptBlock':{
        const c=card()!
        const next=adapt(r,c)
        branch('Sau tuần '+(week+1),next)
        jump(c.b);return go('schedule')
      }
      case 'logs':show('Nhật ký ngoài · v1',form('log',`
        <small>CSV đơn giản hoặc JSON v1. Chỉ nhập các trường đã ánh xạ trong kỳ đang xem. Tín hiệu cần xác nhận thủ công.</small>
        ${field('file','Tệp tự chọn','','file','accept=".json,.csv"')}
        ${field('mapping','Mã, bắt đầu, hết, múi giờ, nguồn, loại, phủ','id,a,b,zone,source,category,coverage','text')}
        ${field('fromLog','Từ',stamp(r.start,p.zone,'input'),'datetime-local')}
        ${field('toLog','Đến',stamp(r.end,p.zone,'input'),'datetime-local')}
        ${check('sample','Thử bằng dữ liệu giả lập')}
        `,'Xem trước')+form('revoke',select('source','Nguồn cần xóa',['Tất cả',...new Set(h.logs.map(v=>v.source))])+'<small>Xóa phiên giao khoảng trên và mốc dự phòng nội bộ.</small>','Xóa theo khoảng')+btn('purge','Thu hồi và xóa '+h.logs.length+' phiên','Trash2','wide'));return
      case 'addlogs':change(x=>x.logs=unique([...x.logs,...logs]));logs=[];return go('review')
      case 'purge':show('Xóa nguồn nhập','<p>Xóa toàn bộ tín hiệu nhập của hồ sơ, kể cả mốc phục hồi nội bộ. Giữ nhật ký thủ công.</p>'+btn('purged','Xác nhận','Trash2'));return
      case 'purged':change(x=>x.logs=[],true);return go('review')
      case 'profiles':show('Kế hoạch của bạn',lib.profiles.map(v=>btn('profile:'+v.id,esc(v.name)+(v.sample?' · Ví dụ':' · Cá nhân'),'Folder','wide')).join('')+
        '<h3>Thử ví dụ mới</h3>'+Object.entries(titles).map(([id,title])=>btn('new:'+id,title,'Plus','wide')).join('')+
        '<h3>Hồ sơ riêng</h3>'+form('new',field('name','Tên hồ sơ','','text','required')+select('kind','Câu hỏi',Object.values(titles)),'Tạo từ trống'));return
      case 'profile':selected=[];change((_,d)=>d.active=arg,false,true);return
      case 'new':case 'reset':{
        const item=create((arg||'project') as Profile['kind'])
        selected=[]
        change((_,d)=>{if(key==='reset'&&h.sample)d.profiles=d.profiles.filter(v=>v.id!==h.id)
          d.profiles.push(item);d.active=item.id},false,true)
        if(['school','house'].includes(item.kind)){await go('pick:B');return go('cash')}
        return
      }
      case 'storage':show('Dữ liệu trên máy',`<p>IndexedDB · bản ${rev} · ${lib.profiles.length} hồ sơ. Bản sao gồm toàn bộ hồ sơ, lịch và nhật ký.</p>
        ${btn('backup','Sao lưu JSON','Download','wide')}${btn('previous','Xem mốc trước','History','wide')}
        ${form('import',field('file','Nhập bản sao','','file','accept=".json"'),'Kiểm tra bản sao')}
        ${btn('reset','Mở lại ví dụ gốc','RotateCcw','wide')}${btn('delete','Xóa hồ sơ này','Trash2','wide')}`);return
      case 'delete':show('Xóa hồ sơ','<p>Xóa '+esc(h.name)+' cùng các nhánh, nhật ký và mốc phục hồi nội bộ. Bản xuất riêng do bạn quản lý.</p>'+btn('deleted','Xác nhận xóa','Trash2','wide warn'));return
      case 'deleted':change((_,d)=>{
        d.profiles=d.profiles.filter(v=>v.id!==h.id)
        if(!d.profiles.length)d.profiles.push(create())
        d.active=d.profiles[0].id
      },true,true);return
      case 'backup':download('life-backup.json',JSON.stringify(lib));return
      case 'previous':{
        await pending
        const old=await load(db!,'previous')
        preview(old.lib,new Date(old.saved).toLocaleString('vi-VN'));return
      }
      case 'restore':if(candidate)change((_,d)=>Object.assign(d,candidate),false,true);return
      case 'reload':location.reload();return
      case 'settings':show('Hiển thị',form('settings',check('kilo','Hiển thị nghìn đồng',lib.kilo)+
        check('eco','Tiết kiệm đồ họa',scene?.settings.eco)+check('reduced','Giảm chuyển động',scene?.settings.reduced)+
        '<p>Phím cách phát / dừng · ← → đổi buổi · Esc đóng bảng. Kéo để xoay, cuộn để thu phóng.</p>','Áp dụng')+btn('profiles','Đổi hồ sơ','Folder','wide'));return
    }
  }
  async function submit(id:string){
    const p=b.p
    switch(id){
      case 'time':return go('jump:'+parseTime(val('date'),p.zone))
      case 'solve':
        input=config.parse({...p,minimum:num('minimum'),pay:num('pay'),reserve:num('reserve')*60,weight:num('weight')})
        limit=250000;search();return
      case 'personalPlan':{
        const item=create('project',true)
        const draft=readEdit(item.list[0].p)
        if(!draft.title.trim()||!draft.need||!draft.free.length)throw Error('Nhập tên việc, số giờ cần làm và ít nhất một khoảng rảnh.')
        item.name=draft.title
        item.list[0].p=draft
        item.list[0].at=draft.cut
        selected=[]
        change((_,d)=>{d.profiles.push(item);d.active=item.id},false,true)
        return go('quickSolve')
      }
      case 'edit':{
        const next=readEdit(p)
        if(!h.sample&&h.list.length===1&&!p.free.length&&!p.need&&!h.cards.length&&p.source==='Người dùng nhập'){
          change(x=>{x.list[0].p=next;x.list[0].at=next.cut},false,true)
        }else branch('Lịch mới '+h.list.length,next)
        if(!r.valid)return go('quickSolve')
        return go('schedule')
      }
      case 'new':{
        const item=create((Object.keys(titles) as Profile['kind'][])[num('kind')],true)
        item.name=val('name')
        selected=[];change((_,d)=>{d.profiles.push(item);d.active=item.id},false,true)
        return go('edit')
      }
      case 'rename':change(x=>x.list.find(v=>v.id===b.id)!.name=val('name'));return
      case 'choose':{
        const ids=h.list.filter(v=>checked('c'+v.id)).map(x=>x.id)
        if(ids.length<2||ids.length>3)throw Error('Chọn hai hoặc ba nhánh.')
        selected=ids;return go('compare')
      }
      case 'fork':{
        const at=parseTime(val('split'),p.zone)
        const parent=lineage(h.list,b,at)
        const plan=schedule(parent.p)
        if(at<plan.start||at>plan.end)throw Error('Mốc ngoài kỳ.')
        const copy=checked('lock')?freeze(plan,at):parent.p
        change(x=>fork(x,parent,(at<b.at?'Giả định · ':'')+val('name'),copy,at))
        jump(at);return go('schedule')
      }
      case 'event':{
        const e=eventSchema.parse(readEvent(p)),list=checked('all')?comparing():[b]
        const ids:string[]=[]
        change(x=>{for(const v of list)ids.push(fork(x,v,v.name+' · '+e.label,applyEvent(schedule(v.p),e)).id)})
        jump(e.effectiveAt)
        if(ids.length>1){selected=ids;return go('compare')}
        return go('why')
      }
      case 'risk':runRisk(false,checked('repair'));return
      case 'ranges':{
        const v=b.budget,base=h.list[0],key=v.study+v.lag?'after':'salary'
        const salaries=[num('lower'),v[key],num('higher')]
        if(salaries[0]>v[key]||salaries[2]<v[key])throw Error('Nhập biên dưới và trên mức thường gặp.')
        const reference=project(schedule(base.p),{...base.budget,months:v.months})
        show('Ba mức lương',table(['Lương','Chênh cuối','Đáy','Hòa vốn'],salaries.map(pay=>{
          const changed=project(r,budget.parse({...v,[key]:pay}))
          const when=breakEven(reference.totals,changed.totals)
          return [btn('salary:'+pay,cash(pay)),cash(changed.balance-reference.balance),cash(changed.low),when.month||'Ngoài kỳ']
        }))+'<p>Nhấn mức lương để thử trên nhánh mới. Mốc gốc · '+esc(base.name)+'.</p>'+btn('cash','Về dòng tiền','Wallet'))
        return
      }
      case 'budget':{
        const v=budget.parse(Object.fromEntries(Object.keys(budgetNames).map(k=>[k,num(k)])))
        change(x=>fork(x,b,'Dòng tiền '+h.list.length,p).budget=v)
        return go('cash')
      }
      case 'commit':
        if(!card())change(x=>x.cards.push(commit(r,b.id,week,val('note'),val('stop'))))
        return go('review')
      case 'review':{
        const c=card()!
        const updated=review(c,val('actual')===''?null:Math.round(num('actual')*60),val('realcash')===''?null:num('realcash'),val('reason'),num('coverage'))
        change(x=>x.cards=x.cards.map(v=>v.id===c.id?updated:v))
        return go('review')
      }
      case 'settings':
        if(scene){scene.economy(checked('eco'));scene.settings.reduced=checked('reduced')}
        change((_,d)=>d.kilo=checked('kilo'));return
      case 'import':preview(JSON.parse(await readFile($<HTMLInputElement>('[name=file]').files![0])),'Tệp JSON trên máy');return
      case 'revoke':{
        const a=parseTime(val('fromLog'),p.zone),end=parseTime(val('toLog'),p.zone)
        const source=[...new Set(h.logs.map(v=>v.source))][num('source')-1]
        if(end<=a)throw Error('Kiểm tra khoảng nhập.')
        change(x=>x.logs=x.logs.filter(v=>(source!==undefined&&source!==v.source)||v.b<=a||v.a>=end),true)
        return go('review')
      }
      case 'log':{
        const mapping=val('mapping'),id=runId
        const raw=checked('sample')?mapping+'\n1,'+t.toFixed()+','+(t+90).toFixed()+','+p.zone+',Mẫu,Làm bài,100':await readFile($<HTMLInputElement>('[name=file]').files![0])
        if(id!==runId)return
        const from=parseTime(val('fromLog'),p.zone),to=parseTime(val('toLog'),p.zone)
        if(from>=to)throw Error('Kiểm tra khoảng nhập.')
        logs=unique(parseLog(raw,mapping)).filter(v=>v.a>=from&&v.b<=to)
        show('Xem trước',table(['Nguồn','Bắt đầu','Danh mục','Phủ'],logs.slice(0,20).map(v=>[esc(v.source),stamp(v.a,p.zone),esc(v.category),v.coverage+'%']))+
          '<p>'+logs.length+' phiên · '+coverage(logs,{a:r.start,b:r.end})+' phút tín hiệu sau gộp.</p>'+btn('addlogs','Cho phép nhập','Check','wide primary'));return
      }
    }
  }
  refresh(true)
  const dispatch=(a:string)=>go(a).catch(error)
  document.onclick=e=>{
    const source=(e.target as HTMLElement).closest<HTMLElement>('[data-go]')
    const a=source?.dataset.go
    if(a==='addRow'||a==='removeRow'){updateSlots(a,source!);return}
    if(a)void dispatch(a)
  }
  document.onsubmit=e=>{e.preventDefault();void submit((e.target as HTMLFormElement).id).catch(error)}
  document.oninput=e=>{
    const el=e.target as HTMLInputElement
    if(el.closest('#slots'))updateSlots('sync')
    if(el.name==='free'){
      try{updateSlots('raw');el.setCustomValidity('')}
      catch(e){el.setCustomValidity(String(e).replace('Error: ',''))}
    }
    if(el.id==='seek'){close();play(false);jump(+el.value)}
  }
  document.onkeydown=e=>{
    if(e.key==='Escape'){
      if(story.length){void dispatch('endFilm');return}
      if($('#panel').hidden&&$('#app').classList.contains('focused'))void dispatch('focus')
      else close()
      return
    }
    if((e.target as HTMLElement).matches('input,select,textarea,button'))return
    const a=({Space:'play',ArrowLeft:'prev',ArrowRight:'next'} as Record<string,string>)[e.code]
    if(a){e.preventDefault();void dispatch(a)}
  }
  let last=0,frame=0
  function animate(now:number){
    frame=requestAnimationFrame(animate)
    const dt=last?(now-last)/1000:0
    last=now
    if(document.hidden||dt>2)return
    if(running&&story.length){
      elapsed+=dt
      const next=story[sceneIndex+1]
      if(elapsed>=3.8)frameAt(sceneIndex+1,true)
      else t=Math.min(next-.001,story[sceneIndex]+elapsed/60)
    }else if(running){
      const prev=Math.floor(t)
      t=Math.min(r.end,t+dt*speed/60)
      if(t>=r.end)play(false)
      if(Math.floor(t)!==prev)jump(t)
      scene?.measure(dt)
    }
    if(running||scene?.dirty())scene?.render(visible,t,false,peer)
  }
  document.onvisibilitychange=()=>last=0
  return {dispatch,start:(v?:typeof scene)=>{scene=v
    if(scene){
      try{
        const saved=localStorage.getItem('life-appearance')
        if(saved&&/^[0-3],[0-2]$/.test(saved)){
          scene.settings.outfit=Number(saved[0])
          scene.settings.weather=Number(saved[2])
        }
      }catch{/* Browser storage is optional. */}
      jump(t)
    }
    frame=requestAnimationFrame(animate)},
    dispose:()=>{cancelAnimationFrame(frame);stop();scene?.dispose()}}
}
