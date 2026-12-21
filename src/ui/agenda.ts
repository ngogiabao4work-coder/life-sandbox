import {btn,esc,icon,$,type Icon} from './components.ts'
import {local,stamp,hours} from '../domain/calendar.ts'
import {labels} from '../adapters/export.ts'
import type {Plan} from '../engine/schedule.ts'

const dayLabels=['T2','T3','T4','T5','T6','T7','CN']
export function agenda(plan:Plan,week:number,time:number){
  const {p,weeks}=plan
  const dates=$('#days')
  const day=time===plan.end?6:local(time,p.zone).dayOfWeek-1
  const key=week+'-'+day+'-'+p.cut
  if(dates.dataset.key===key)return
  dates.dataset.key=key
  const start=local(weeks[week],p.zone)
  const date=(i:number)=>start.add({days:i}).epochMilliseconds/60000
  $('#weekNav').innerHTML=btn('moveWeek:-1','','ChevronLeft','ghost','Tuần trước')+
    btn('weeks','Tuần '+(week+1)+' / '+p.weeks+icon('ChevronDown',14),undefined,'week')+
    btn('moveWeek:1','','ChevronRight','ghost','Tuần sau')
  $<HTMLButtonElement>('#weekNav button:first-child').disabled=week===0
  $<HTMLButtonElement>('#weekNav button:last-child').disabled=week===p.weeks-1
  dates.innerHTML=dayLabels.map((name,i)=>{
    const from=date(i),end=date(i+1)
    const tasks=plan.tasks.filter(t=>t.a<end&&t.b>from)
    const first=tasks[0]
    const event=p.events.find(e=>e.effectiveAt>=from&&e.effectiveAt<end)
    const target=event?.effectiveAt??(first?Math.max(from,first.a):from+720)
    const kind=event?'lost':first?.kind??'rest'
    const task=first?.kind==='study'?p.title:first?labels[first.kind]:'Trống'
    const what=event?.label??task
    const duration=first?hours(Math.min(end,first.b)-Math.max(from,first.a)):''
    const description=stamp(from,p.zone,'date')+' · '+what+(first?' · '+stamp(target,p.zone,'time')+' · '+duration:'')
    return btn('day:'+target,`<span class="dayLabel">${name} <b>${start.add({days:i}).day}</b></span>
      <span class="dayTask"><i class="${kind}"></i><span>${esc(what)}</span>${tasks.length>1?'<em>+'+(tasks.length-1)+'</em>':''}</span>`,
      undefined,'day '+(day===i?'today':''),description)
  }).join('')
}
export function weekList(plan:Plan,at:number){
  return plan.weeks.slice(0,-1).map((t,i)=>{
    const events=plan.p.events.filter(e=>e.effectiveAt>=t&&e.effectiveAt<plan.weeks[i+1])
    const date=stamp(t,plan.p.zone,'short')+' – '+stamp(plan.weeks[i+1]-1,plan.p.zone,'short')
    return btn('jump:'+t,'<span>Tuần '+(i+1)+'<small>'+date+'</small></span><b>'+plan.counts[i]+' ca</b>'+icon('ChevronRight',16),
      events.length?'Zap':'CalendarDays','listItem '+(at===i?'chosen':''))
  }).join('')
}
type Item=[string,Icon,string,string]
function menu(items:Item[]){
  return items.map(([id,i,title,note])=>btn(id,'<span>'+title+'<small>'+note+'</small></span>'+icon('ChevronRight',17),i,'listItem')).join('')
}
export function toolbox(){
  return '<a class="returnSimple" href="?plan">Về lịch đơn giản</a>'+menu([
    ['personal','Plus','Tạo lịch riêng','Đặt mục tiêu và tự xếp ca theo giờ rảnh'],
    ['today','CalendarDays','Hôm nay','Tua tới ngày hiện tại trong kế hoạch'],
    ['progress','Flower2','Vườn tiến độ','Xem từng tuần bạn làm được bao nhiêu'],
    ['edit','Pencil','Sửa mục tiêu và giờ rảnh','Thay số giờ, lịch học, ca làm và tiền công'],
    ['events','Zap','Thử biến cố','Mất buổi, chậm lương hoặc phát sinh chi phí'],
    ['cash','Wallet','Dòng tiền','Xem lúc thiếu tiền, so biên lương và tiền thuê'],
    ['risk','Shuffle','Thử nhiều tình huống','Đo khả năng đạt mục tiêu với giả định của bạn'],
    ['branches','GitBranch','Các phương án','Đổi tên, chọn để so sánh hoặc xóa'],
    ['fork','Plus','Rẽ nhánh tại đây','Thử một hướng khác từ thời điểm đang xem'],
    ['storage','Folder','Dữ liệu trên máy','Sao lưu, khôi phục hoặc mở lại ví dụ'],
    ['help','CircleHelp','Cách sử dụng','Thử ngay với kế hoạch hiện tại'],
    ['settings','Settings2','Cài đặt','Chuyển động, đồ họa và tiền tệ']
  ])
}
export function help(r:Plan){
  const {p}=r
  return '<p>Chọn một ngày ở dưới cảnh để xem nhân vật đang làm gì. Bấm lại ngày ấy để mở lịch chi tiết.</p>'+menu([
    ['edit','Pencil','Bạn muốn làm xong việc gì?',esc(p.title)+' · '+hours(p.need)+' trong '+p.weeks+' tuần. Sửa thời gian rảnh và tiền công tại đây.'],
    ['solve','Target','Tìm lịch phù hợp','Đặt mức thu và giờ dự phòng tối thiểu. Mở kết quả để thử trên một phương án mới.'],
    ['compare','ArrowLeftRight','So sánh hai lịch','Xem lúc hai phương án bắt đầu khác nhau.'],
    ['events','Zap','Nếu có việc đột xuất?','Chọn lúc biết tin và lúc bắt đầu bận.'],
    ['review','CalendarCheck','Chốt tuần và tải lịch','Quay lại Nhật ký để ghi giờ thực tế và sửa tuần tiếp theo.'],
    ['profiles','Plus','Tạo kế hoạch của bạn','Chọn một ví dụ khác hoặc bắt đầu từ lịch trống.']
  ])
}
