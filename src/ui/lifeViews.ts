import {hours,stamp,length,local} from '../domain/calendar.ts'
import {atTime,type Plan} from '../engine/schedule.ts'
import {isEvent,routine,zone,type Decision,type Experiment,type Futures,type Outcome,type Day} from '../engine/futures.ts'
import {btn,esc,icon,money,table,type Icon} from './components.ts'

export const badge=(side:number)=>'<span class="pathId path'+side+'">'+(side?'B':'A')+'</span>'
const numeric=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:3})
export const amount=(n:number)=>Math.abs(n)>=1_000_000&&n%1000===0?numeric.format(n/1_000_000)+' tr':money(n)
const duration=(m:number)=>hours(m).trim()
export const dateLabel=(t:number)=>stamp(t,zone,'short')
export function frame(){
  return `<div class="lifeBar">
    <a class="logo backSimple" href="./" title="Cây cuộc đời"><span class="mark">${icon('TreePalm',28)}${icon('Waves',28)}</span><strong>Life Sandbox</strong></a>
    <div id="topic"></div>
    ${btn('mine','Mô phỏng của tôi','Plus','primary')}
    ${btn('library','','Ellipsis','ghost','Mở ví dụ, lịch và các mô phỏng đã lưu')}
  </div>
  <section class="lifeStage">
    <div class="worlds">
      <div id="scene" class="parallel" aria-label="Hai cuộc sống cùng thời điểm"></div>
      <div class="divide"></div>
      <div id="pathLabels"></div>
      <div id="activities"></div>
      <div id="graphics" role="alert"></div>
    </div>
    <div id="lifeDock">
      <div class="lifeRow">
        <div class="lifeDate">
          ${btn('yesterday','','ChevronLeft','ghost','Ngày trước')}
          <label>${icon('CalendarDays')}<span id="watchDate"></span><input type="date" name="watch" aria-label="Đến ngày"></label>
          ${btn('tomorrow','','ChevronRight','ghost','Ngày sau')}
        </div>
        <div id="dayPlay"></div>
        <div id="pauseLife"></div>
      </div>
      <div class="dayStrip">
        <output id="hour" for="hourRange"></output>
        <input id="hourRange" type="range" min="0" max="1439" step="1" aria-label="Giờ trong ngày">
      </div>
      <div id="hourMarks">${[0,3,6,9,12,15,18,21].map(h=>
        '<button data-go="time:'+h+'" style="left:'+h*60/1439*100+'%">'+h+'h</button>').join('')}</div>
    </div>
  </section>
  <main id="lifePanel" aria-label="Hai lựa chọn"></main>
  <div id="lifeStatus" role="alert"></div>`
}
export function title(d:Decision,sample:boolean){
  return btn('library','<span>'+esc(d.question)+'</span>'+(sample?'<small>Ví dụ</small>':'')+icon('ChevronDown',16),undefined,'topicBtn')
}
export function pathNames(d:Decision){
  return d.options.map((v,i)=>`<div>${btn('edit:'+i,badge(i)+'<span>'+esc(v.name)+'</span>'+icon('Pencil',15),undefined,'pathName','Sửa lựa chọn '+(i?'B':'A')+' · '+v.name)}</div>`).join('')
}
export function activity(r:Plan,t:number){
  const {current,segment}=atTime(r,t)
  let label='Thời gian riêng',symbol:Icon='Sun'
  const h=local(t,zone).hour
  if(h<6||h>=22){label='Ngủ';symbol='MoonStar'}
  if(current?.kind==='study'){label=r.p.title;symbol='Laptop'}
  if(segment){
    label=segment.kind==='work'?'Đi làm':segment.kind==='outbound'?'Đến chỗ làm':'Về nhà'
    symbol=segment.kind==='work'?'BriefcaseBusiness':'Route'
  }
  const span=segment??current
  const time=span?stamp(span.a,zone,'time')+' – '+stamp(span.b,zone,'time'):''
  return '<div><span class="lifeActivity">'+icon(symbol)+'<span>'+esc(label)+(time?'<small>'+time+'</small>':'')+'</span></span></div>'
}

function difference(a:Outcome,b:Outcome,d:Decision){
  const diff=b.cash-a.cash,goal=b.focus-a.focus,free=b.personal-a.personal
  const words=[]
  if(diff)words.push('còn '+(diff>0?'nhiều':'ít')+' hơn '+amount(Math.abs(diff)))
  if(goal)words.push('dành '+(goal>0?'thêm ':'ít hơn ')+duration(Math.abs(goal))+' cho “'+esc(d.goal)+'”')
  if(free)words.push('có '+(free>0?'thêm ':'ít hơn ')+duration(Math.abs(free))+' thời gian riêng')
  if(!words.length)return 'Đến đây, hai hướng có cùng số dư, thời gian cho mục tiêu và thời gian riêng.'
  return 'So với A, chọn B thì bạn '+words.join(', ')+'.'
}
export function report(d:Decision,x:Experiment,paths:Futures,month:number){
  const a=paths[0][month-1],b=paths[1][month-1]
  function metric(symbol:Icon,label:string,left:number,right:number,format:(n:number)=>string){
    return `<div class="lifeMetric"><span>${icon(symbol,17)}${esc(label)}</span>
      <strong class="${left<0?'danger':''}">${format(left)}</strong>
      <strong class="${right<0?'danger':''}">${format(right)}</strong></div>`
  }
  const alerts=[a,b].map((v,i)=>v.first?
    btn('date:'+v.first,badge(i)+'<span>Thiếu tiền từ '+dateLabel(v.first)+' · Cần thêm '+amount(-v.low)+' để đủ cả kỳ</span>'+icon('ChevronRight'),undefined,'shortCash'):'').join('')
  const change=x.switchAt>1?'B đi theo A đến hết tháng '+(x.switchAt-1)+'. ':''
  const event=isEvent(x)?(x.shock>month?'Sắp tới · ':'')+'Tháng '+x.shock+' · '+[x.expense?'Chi thêm '+amount(x.expense):'',x.unpaid?'Mất thu nhập':''].filter(Boolean).join(' + '):''
  return `<div class="monthHeader">
      <h1>Sau ${month} tháng</h1>${btn('math','Cách tính','CircleHelp','textlink')}
    </div>
    <div class="monthPick" aria-label="Tua theo tháng">
      ${paths[0].map((_,i)=>`<button class="${i+1===month?'here':''}" aria-label="Tháng ${i+1}" aria-pressed="${i+1===month}" data-go="month:${i+1}">${i+1}</button>`).join('')}
    </div>
    <div class="lifeUntil">Từ ${stamp(paths[0][0].days[0].start,zone,'date')} đến ${stamp(a.days.at(-1)!.start,zone,'date')}</div>
    <div id="figures">
      <div class="lifeMetric"><span>Tổng dự kiến</span>${badge(0)}${badge(1)}</div>
      ${metric('Wallet','Tiền còn lại',a.cash,b.cash,amount)}
      ${metric('Target',d.goal,a.focus,b.focus,duration)}
      ${metric('BriefcaseBusiness','Làm việc',a.work,b.work,duration)}
      ${metric('Sun','Thời gian riêng',a.personal,b.personal,duration)}
      ${metric('Route','Đi lại',a.travel,b.travel,duration)}
    </div>
    <p class="meaning">${change}${difference(a,b,d)}</p>
    ${alerts}
    <div class="tryActions">
      ${event?'<div class="changeNote">'+esc(event)+'</div>':''}
      ${btn('experiment',event||change?'Sửa tình huống':'Thử biến cố hoặc đổi hướng','Zap','wide trial')}
      ${event||change?btn('reset','Về tình huống ban đầu','RotateCcw','textlink'):''}
      ${btn('choose','Thử một tuần ngoài đời','CalendarCheck','wide primary')}
    </div>`
}

export function explain(d:Decision,paths:Futures,month:number){
  const outcomes=paths.map(p=>p[month-1])
  const values=(label:string,fn:(v:Outcome)=>string)=>[label,...outcomes.map(fn)]
  return `<p>Hai hướng cùng bắt đầu với ${money(d.savings)}. Chi phí chung là ${money(d.cost)} mỗi tháng. Mỗi kỳ tính từ ngày bắt đầu đến trước ngày tương ứng tháng sau.</p>
    ${table(['Sau '+month+' tháng','A','B'],[
      values('Tổng thu',v=>money(v.income)),values('Tổng chi',v=>money(v.spent)),
      values('Còn lại',v=>money(v.cash)),values('Thấp nhất',v=>money(v.low)),
      values('Làm việc',v=>duration(v.work)),values('Đi lại',v=>duration(v.travel)),
      values(esc(d.goal),v=>duration(v.focus)),values('Thời gian riêng',v=>duration(v.personal))
    ])}
    <p>Chi ban đầu và phát sinh tính vào đầu kỳ. Chi thường xuyên chia đều từng ngày. Tiền về cuối kỳ, sau khoản chi ngày cuối. Số dư âm là phần còn thiếu.</p>
    <h3>Tiền còn lại cuối tháng</h3>
    ${table(['Tháng','A','B'],paths[0].slice(0,month).map((v,i)=>[btn('month:'+(i+1),String(i+1)),money(v.cash),money(paths[1][i].cash)]))}
    <p>Mỗi ngày dành 8 giờ ngủ từ 22h. Thời gian riêng gồm cả ăn uống, việc nhà và nghỉ ngơi. Hoạt động bắt đầu lúc 8h, tính từ thứ Hai mỗi tuần. Quán cà phê và bàn học minh họa công việc và mục tiêu của bạn.</p>
    <p>Đây là kịch bản theo số bạn nhập. Thu nhập cố định cho từng hướng. Số giờ luyện tập chỉ đo thời gian dành cho mục tiêu.</p>
    ${outcomes.map((v,i)=>'<details><summary>Sổ thu chi '+(i?'B':'A')+'</summary>'+table(['Ngày','Khoản','Số dư'],v.rows.map(e=>[dateLabel(e.at),esc(e.label)+'<br>'+money(e.value),money(e.balance)]))+'</details>').join('')}
    ${btn('home','Về so sánh','ArrowLeftRight','wide primary')}`
}
export function weekView(days:Day[],goal:string){
  const tasks=days.flatMap(routine)
  const minutes=tasks.filter(t=>t.kind==='study').reduce((s,t)=>s+length(t),0)
  return `<p>${days.length} ngày từ ${dateLabel(days[0].start)} · ${esc(goal)} dự kiến ${duration(minutes)}.</p>
    <ul class="trialDays">${days.map(day=>{
      const list=routine(day).map(t=>stamp(t.a,zone,'time')+' – '+stamp(t.b,zone,'time')+' '+(t.kind==='study'?esc(goal):day.travel?'Đi làm và đi lại':'Đi làm'))
      return '<li><b>'+dateLabel(day.start)+'</b><span>'+(list.join('<br>')||'Thời gian riêng')+'</span></li>'
    }).join('')}</ul>`
}
