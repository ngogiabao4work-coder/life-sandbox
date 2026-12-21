import {activityName,btn,esc,icon,message,planName,type Icon,$} from './components.ts'
import {hours,stamp,length,local} from '../domain/calendar.ts'
import type {Profile,Branch} from '../engine/branches.ts'
import {atTime,type Plan} from '../engine/schedule.ts'
import {project} from '../engine/cashflow.ts'
import {saturday} from '../domain/sample.ts'
import {modes} from '../scene/cameras.ts'
import {movement,climate} from '../scene/routine.ts'
import {agenda} from './agenda.ts'

const tools:[string,string,Icon][]=[
 ['schedule','Lịch tuần','CalendarDays'],['compare','So sánh','ArrowLeftRight'],
 ['solve','Tìm lịch','Target'],['review','Nhật ký','NotebookPen'],['toolbox','Thêm','Ellipsis']
]
export function mount(){
  $('#app').innerHTML=`
    <header>
      <a class="logo backSimple" href="?plan" aria-label="Về lịch đơn giản" title="Về lịch đơn giản"><span class="mark">${icon('TreePalm',28)}${icon('Waves',28)}</span><strong>Life Sandbox</strong></a>
      <div id="profile"></div><div id="personal"></div>
      <nav aria-label="Thao tác">${tools.map(([id,title,i])=>btn(id,title,i,'tool')).join('')}</nav>
      <div class="row actions">${btn('undo','','Undo2','ghost','Hoàn tác')}${btn('redo','','Redo2','ghost','Làm lại')}
        <i></i>${btn('help','','CircleHelp','ghost','Cách sử dụng')}${btn('settings','','Settings2','ghost','Cài đặt')}</div>
    </header>
    <main id="stage">
      <div id="scene" aria-label="Mô phỏng không gian 3D"></div>
      <div id="clock"></div><div id="camera"></div><div id="current"></div>
      <div id="preview"></div>
      <div id="film" hidden></div>
      <footer>
        <div class="transport">
          <div id="controls" class="row"></div>
          <div id="track"></div>
          <div id="weekNav"></div>
        </div>
        <div id="days" aria-label="Chọn ngày để tua"></div>
      </footer>
    </main>
    <aside id="info" aria-label="Kế hoạch"></aside>
    <section id="panel" hidden aria-label="Chi tiết">
      <div class="head"><h2></h2>${btn('close','','X','ghost','Đóng')}</div><article></article>
    </section>
    <div id="banner" role="alert"></div><div id="graphics" role="alert"></div>
    <div id="toast" role="status"></div>`
}
function options(h:Profile,b:Branch){
  const list=h.list.slice(0,3)
  const extra=!list.includes(b)
  const tabs=list.map(v=>{
    const title=planName(v.name)
    return btn('pick:'+v.id,'<span>'+esc(title)+'</span>',undefined,v===b?'selected':'',title)
  }).join('')
  const current=extra?btn('branches','<span>'+esc(planName(b.name))+'</span>','GitBranch','selected currentPlan',b.name):''
  return `<div class="row spread optionHead"><strong>${extra?esc(planName(b.name)):'Phương án'}</strong>${btn('branches',extra?'Đổi lịch':'Quản lý','GitBranch','textlink')}</div>
    <div id="branches">${tabs}${current}${list.length===1?btn('fork','Tạo thêm','Plus'):''}</div>`
}
export function distribution(r:Plan){
  const totalWork=r.jobs.reduce((n,t)=>n+length(t),0)
  const values=[r.main+r.other,totalWork,r.buffer]
  const total=values.reduce((s,x)=>s+x,0)
  if(!total)return ''
  const types=['study','work','spare']
  return `<div class="allocation"><div class="row spread"><strong>Phân bổ thời gian</strong><span>${hours(total)}</span></div>
    <div class="segments">${values.map((x,i)=>x?'<div class="'+types[i]+'" style="flex:'+x+'"></div>':'').join('')}</div>
    <div class="key">${values.map((x,i)=>'<span><i class="'+types[i]+'"></i>'+['Bài','Ca làm','Dự phòng'][i]+' <b>'+hours(x)+'</b></span>').join('')}</div></div>`
}
function forecast(r:Plan){
  const periods=r.weeks.slice(1).map(t=>atTime(r,t))
  const goal=Math.max(1,r.p.need,...periods.map(d=>d.done))
  const chart=periods.map(({done},i)=>{
    const percent=Math.min(100,Math.max(1,100*done/goal))
    const label='Cuối tuần '+(i+1)+' · '+hours(done)
    return btn('jump:'+(r.weeks[i+1]-1),'<span style="height:'+percent+'%"></span>',undefined,
      r.p.need&&done>=r.p.need?'complete':'',label)
  }).join('')
  const finish=!r.missing&&r.p.need&&r.finish?'Xong '+stamp(r.finish,r.p.zone,'short'):''
  return '<div class="forecast"><div class="row spread"><b>Tiến độ dự kiến</b>'+btn('progress',finish||'Chi tiết','Flower2','textlink')+'</div>'+
    '<div class="columns">'+chart+'</div><div class="row spread"><small>Tuần 1</small><small id="soFar"></small><small>Tuần '+r.p.weeks+'</small></div></div>'
}
export function hud(h:Profile,b:Branch,r:Plan,cash:(x:number)=>string,mode:number){
  const p=r.p
  $('#profile').innerHTML=btn('profiles','<span>'+esc(h.name)+'</span>'+(h.sample?'<small>Mẫu</small>':'')+icon('ChevronDown',15),undefined,'project','Chọn hoặc tạo kế hoạch')
  $('#personal').innerHTML=h.sample?btn('personal','Tạo lịch riêng','Plus','outline'):btn('today','Hôm nay','CalendarDays','outline')
  const shock=saturday(p)
  const long=h.kind==='house'||h.kind==='school'
  const projection=long?project(r,b.budget):null
  const affected=p.events.some(e=>e.eventId===shock.eventId)||p.cut>shock.observedAt
  const metric=(key:string,i:Icon,title:string,v:string,note:string,bad=false)=>btn(key==='cash'?'cash':'why:'+key,
    `<span><b>${title}</b><small>${note}</small></span><strong>${v}</strong>${icon('ChevronRight',15)}`,i,'metric '+(bad?'problem':''))
  const status=r.valid?(long?'Lịch đủ thời gian':'Đủ giờ, tiền và dự phòng'):message(r,cash)
  const main=r.valid?'review':'quickSolve'
  const suggest=affected||!h.sample||long?'events':'shock'
  const test=suggest==='shock'?'Thử mất sáng thứ Bảy':affected?'Thử biến cố khác':'Thử biến cố'
  $('#info').innerHTML=`
    <div class="summary">
      <div class="row spread"><h1>${esc(p.title)} · ${hours(p.need)}</h1>${btn('edit','','Pencil','edit','Sửa mục tiêu và giờ rảnh')}</div>
      <div class="dates">${icon('CalendarDays',15)}${stamp(r.start,p.zone,'short')} – ${stamp(r.end-1,p.zone,'date')} <span>·</span> ${p.weeks} tuần</div>
    </div>
    ${options(h,b)}
    <small id="future" class="warn"></small>
    <div class="verdict ${r.valid?'':'warn'}">${icon(r.valid?'CheckCircle2':'AlertTriangle',20)}<span>${status}</span></div>
    <div class="metrics">
      ${metric('hours','Laptop','Quỹ giờ làm bài',hours(r.capacity),'Cần '+hours(p.need+p.second)+' làm bài',!!r.missing)}
      ${projection?metric('cash','Wallet','Số dư cuối kỳ',cash(projection.balance),b.budget.months+' tháng',projection.balance<0)
        :metric('pay','Wallet','Thu từ '+r.jobs.length+' ca',cash(r.income),'Cần '+cash(p.minimum),r.income<p.minimum)}
      ${projection?metric('cash','Coins','Đáy số dư',cash(projection.low),'Thấp nhất trong kỳ',projection.low<0)
        :metric('reserve','Timer','Dự phòng',hours(r.buffer),'Giữ ít nhất '+hours(p.reserve),r.buffer<p.reserve)}
    </div>
    ${p.need&&!long?forecast(r):distribution(r)}
    <div class="row spread reason">${btn('why','Xem cách tính','CircleHelp','textlink')}${btn('fork','Tạo bản thử','GitBranch','textlink')}</div>
    <div class="footActions">
      ${btn(suggest,test,'Zap','wide impact')}
      ${btn(main,r.valid?'Chốt kế hoạch tuần này':affected?'Tìm lịch sau biến cố':'Tìm cách sửa lịch',r.valid?'CalendarCheck':'Target','wide primary commit')}
    </div>`
  $('#track').innerHTML=`
    <input aria-label="Tua thời gian" id="seek" type="range" min="${r.start}" max="${r.end}" step="1">
    <div class="ticks">${p.events.map(e=>`<button data-go="jump:${e.effectiveAt}" aria-label="${esc(e.label)}" title="${esc(e.label)}" style="left:${100*(e.effectiveAt-r.start)/(r.end-r.start)}%"></button>`).join('')}</div>`
  $('#preview').innerHTML=btn('film','<span>Xem nhanh tuần</span>','Clapperboard','preview','Xem nhanh tuần này')
  $('#camera').innerHTML=btn('outfit','','Shirt','glass','Áo và thời tiết')+btn('camera',modes[mode],'Camera','glass','Đổi góc nhìn')+btn('home','','Focus','glass','Đặt lại góc nhìn')+btn('focus','','Maximize','glass','Xem toàn cảnh')
  $('#days').removeAttribute('data-key')
}
export function controls(run:boolean,speed:number){
  $('#controls').innerHTML=btn('prev','','StepBack','ghost','Buổi trước')+btn('play','',run?'Pause':'Play','primary round',run?'Tạm dừng':'Phát')+
    btn('next','','StepForward','ghost','Buổi tiếp')+btn('speed',speed+'×'+icon('ChevronDown',14),undefined,'speed','Đổi tốc độ')
}
export function timeline(r:Plan,t:number,cash:(x:number)=>string,pair?:{name:string,other:string,plan:Plan},weather=0){
  const z=r.p.zone
  const week=Math.min(r.p.weeks-1,r.weeks.findLastIndex(a=>a<=t))
  const now=atTime(r,t)
  const {paid,current,event,done,segment}=now
  const seek=$<HTMLInputElement>('#seek')
  seek.value=String(t)
  seek.style.setProperty('--value',100*(t-r.start)/(r.end-r.start)+'%')
  seek.setAttribute('aria-valuetext',stamp(t,z))
  agenda(r,week,t)
  const moving=segment&&segment.kind!=='work'
  const pose=movement(r,t)
  const rainy=weather===2||weather===0&&climate(r,t).rainy
  const activity=!event&&!current?(pose.sleeping?'Nghỉ đêm':pose.reading?'Đọc sách':'Thời gian riêng'):!event&&current?.kind==='study'?(r.p.title==='Đồ án'?'Làm đồ án':esc(r.p.title)):esc(activityName(now))
  const span=segment??current
  const duration=event?stamp(event.effectiveAt,z,'time')+' – '+stamp(event.end,z,'time'):
    span?stamp(span.a,z,'time')+' – '+stamp(span.b,z,'time'):'Thời gian riêng'
  const hour=local(t,z).hour
  const period=rainy?'CloudRain':hour<5||hour>=19?'MoonStar':hour<8?'Sunrise':hour>=17?'Sunset':'Sun'
  const day=local(t,z).dayOfWeek
  $('#clock').innerHTML=btn('time',`<span class="light ${period}">${icon(period,26)}</span><span><strong>${stamp(t,z,'time')}</strong><small>${day===7?'Chủ nhật':'Thứ '+(day+1)}, ${stamp(t,z,'short')}</small></span>`,undefined,'clock glass','Tua tới ngày giờ khác')
  $('#current').innerHTML=btn('schedule',`<span><strong>${activity}</strong><small>${duration}</small></span>`,event?'Zap':moving?'Route':current?.kind==='work'?'BriefcaseBusiness':current?.kind==='study'?'Laptop':'Sun','glass activity')
  const soFar=document.querySelector('#soFar')
  if(soFar){
    soFar.textContent='Đã làm '+hours(Math.floor(done))
    document.querySelectorAll('.columns button').forEach((el,i)=>el.classList.toggle('now',i===week))
  }
  $('#current').title='Đến mốc xem · '+cash(paid)+' · '+hours(Math.floor(done))
  $('#current').classList.toggle('split',!!pair)
  if(!pair){
    $('#current').innerHTML+=btn('progress','<span><b>'+hours(Math.floor(done))+'</b> đã làm · <b>'+cash(paid)+'</b> đã thu</span>',undefined,'liveProgress')
  }
  if(pair){
    const caption=(name:string,plan:Plan)=>{
      const v=atTime(plan,t)
      const label=activityName(v)
      return btn('compare','<span><strong>'+esc(planName(name))+'</strong><small>'+esc(label)+' · đã thu '+cash(v.paid)+'</small></span>',undefined,'glass activity')
    }
    $('#current').innerHTML=caption(pair.name,r)+caption(pair.other,pair.plan)
  }
}
