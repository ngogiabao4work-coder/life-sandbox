import {clock,hours,length,local,pad,stamp} from '../domain/calendar.ts'
import {today,zone,currentMinute,type Goal,type Arrangement} from '../engine/simple.ts'
import {btn,esc,icon} from './components.ts'

const names=['Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy','Chủ nhật']
export function dayName(t:number){
  const day=local(t,zone)
  const distance=today().until(day.toPlainDate()).days
  const name=distance===0?'Hôm nay':distance===1?'Ngày mai':names[day.dayOfWeek-1]
  return name+', '+stamp(t,zone,'short')
}
export function availability(goal:Goal){
  const days=goal.days.length===7?'Mỗi ngày':goal.days.map(day=>day===7?'CN':'T'+(day+1)).join(', ')
  return (days||'Chọn ngày')+' · '+clock(goal.start)+' – '+clock(goal.end)
}
function dueDate(goal:Goal){
  const [,month,day]=goal.deadline.split('-')
  return day+'/'+month
}
export function shell(){
  return `<div class="simpleBar">
    <a class="logo" href="?compare" title="Trở về mô phỏng"><span class="mark">${icon('TreePalm',28)}${icon('Waves',28)}</span><strong>Life Sandbox</strong></a>
    <a href="?advanced" title="Thử các phương án, tính thu nhập và xem mô phỏng riêng">${icon('Settings2')} Nâng cao</a>
  </div>
  <div class="island">
    <div id="scene" aria-label="Đảo 3D minh họa"></div>
    <div class="sceneTools"><span id="sceneTime"></span><span id="motion"></span></div>
    <div id="graphics" role="alert"></div>
  </div>
  <main id="planner">
    <div id="paper"><div id="notice" role="alert"></div><div id="sheet"></div></div>
  </main>`
}
export function editor(goal:Goal,editing:boolean,canCancel:boolean){
  const labels=['T2','T3','T4','T5','T6','T7','CN']
  const days=labels.map((label,i)=>`<label>
    <input type="checkbox" name="day" value="${i+1}" aria-label="${names[i]}" ${goal.days.includes(i+1)?'checked':''}>
    <span>${label}</span></label>`).join('')
  return `<h1 tabindex="-1">${editing?'Sửa lịch':'Bạn muốn làm xong việc gì?'}</h1>
    <p>${editing?'Lịch mới sẽ giữ lại những buổi bạn đã làm.':'Nhập một việc, mình sẽ chia thành từng buổi theo giờ bạn rảnh.'}</p>
    <form id="quick">
      <label>Tên việc<input name="title" required maxlength="80" placeholder="Ví dụ, ôn thi tiếng Anh" value="${esc(goal.title)}"></label>
      <div class="pair">
        <label>Tổng số giờ<input type="number" name="hours" min="0.25" max="240" step="0.25" required value="${goal.minutes/60}"></label>
        <label>Hạn cuối<input type="date" name="deadline" min="${today()}" max="${today().add({days:89})}" required value="${goal.deadline}"></label>
      </div>
      <details id="availability">
      <summary>${icon('Clock3')}<span>Giờ rảnh<b id="timeRange">${availability(goal)}</b></span><span class="modify">Đổi ${icon('ChevronDown',16)}</span></summary>
      <fieldset>
        <legend>Bạn rảnh ngày nào?</legend><div class="weekPick">${days}</div>
        <div class="pair">
          <label>Từ<input type="time" name="start" required value="${clock(goal.start)}"></label>
          <label>Đến<input type="time" name="end" required value="${clock(goal.end)}"></label>
        </div>
      </fieldset>
      </details>
      ${goal.skip.length?'<label class="restore"><input type="checkbox" name="restore"> Xếp lại cả những ngày đã bỏ qua</label>':''}
      <div id="estimate" aria-live="polite"></div>
      <button class="primary wide">${editing?'Lưu thay đổi':'Xếp lịch cho tôi'}${icon('ArrowRight')}</button>
    </form>
    <div class="minorActions">${canCancel?btn('cancel','Quay lại','ChevronLeft','textlink'):''}
      ${editing?'':btn('example','Thử ví dụ ôn thi','Play','textlink')}</div>`
}

export function summary({sessions,plan,conflicts}:Arrangement){
  if(plan.missing){
    const reason=conflicts?'Có '+conflicts+' buổi trùng lịch khác. ':''
    return notice(reason+'Còn thiếu '+hours(plan.missing).trim()+'. Thêm giờ rảnh hoặc lùi hạn.',true)
  }
  if(!sessions.length)return notice('Bạn đã làm đủ số giờ này.')
  const finish=sessions.at(-1)!.b
  return notice(sessions.length+' buổi · Dự kiến xong lúc '+stamp(finish,zone,'time')+' ngày '+stamp(finish,zone,'short'))
}
export function notice(message:string,warn=false){
  return `<div class="answer ${warn?'shortage':''}">${icon(warn?'AlertTriangle':'CalendarCheck',21)}<span>${esc(message)}</span></div>`
}
function spanText(t:{a:number,b:number}){
  return stamp(t.a,zone,'time')+' – '+stamp(t.b,zone,'time')
}
export function itinerary(goal:Goal,arr:Arrangement,undo:boolean,sample:boolean){
  const {sessions,completed}=arr
  const next=sessions[0]
  const finished=completed===goal.minutes
  const late=next&&next.b<=currentMinute()
  const first=late?'Buổi đã qua':next?.a<currentMinute()?'Buổi đang diễn ra':'Buổi tiếp theo'
  const item=(t:typeof next)=>`<li><span>${dayName(t.a)}</span><strong>${spanText(t)}</strong></li>`
  const update=btn('edit','Sửa lịch','Pencil','textlink')
  return `${sample?'<div class="sampleNote">Lịch ví dụ · Chưa lưu</div>':''}
    <h1 tabindex="-1">${esc(goal.title)}</h1>
    <div class="line"><span>Hạn ${dueDate(goal)} · Đã làm ${hours(completed)} / ${hours(goal.minutes)}</span>${update}</div>
    <div class="meter"><div style="width:${100*completed/goal.minutes}%"></div></div>
    ${finished?`<h2>${icon('CheckCircle2',28)} Bạn đã làm đủ ${hours(goal.minutes)}!</h2>`:''}
    ${next?`<h2>${first}</h2>
      <div class="appointment"><div class="calendarLeaf"><b>Tháng ${local(next.a,zone).month}</b><strong>${pad(local(next.a,zone).day)}</strong></div>
        <div><strong>${dayName(next.a).split(',')[0]}</strong><span>${spanText(next)} · ${hours(length(next))}</span></div>
      </div>`:''}
    ${finished?'':late?notice('Buổi này đã qua. Bạn đã làm xong hay cần xếp lại?',true):summary(arr)}
    ${sample?btn('create','Tạo lịch của tôi','Plus','primary wide'):next?
      btn('done','Đã làm '+hours(length(next)).trim(),'Check','primary wide')+
      btn('skip',late?'Đã lỡ, xếp lại từ hôm nay':'Bận buổi này, xếp lại','CalendarDays','wide'):
      btn(finished?'create':'edit',finished?'Thêm việc mới':'Chọn lại giờ rảnh',finished?'Plus':'CalendarDays','primary wide')}
    ${undo?btn('undo','Hoàn tác','Undo2','textlink undo'):''}
    ${sessions.length>1?`<details ${sessions.length<=7?'open':''}><summary>Các buổi sau (${sessions.length-1})</summary><ul>${sessions.slice(1).map(item).join('')}</ul></details>`:''}
    ${goal.done.length?`<details><summary>Đã đánh dấu xong (${goal.done.length})</summary><ul>${goal.done.map(item).join('')}</ul></details>`:''}
    ${sample?'':`<div class="minorActions">
      ${next?btn('export','Tải lịch (.ics)','Download','textlink'):''}
      ${finished?'':btn('create','Việc mới','Plus','textlink')}
      ${btn('saved','Việc đã lưu','Folder','textlink')}
    </div>`}
  `
}
