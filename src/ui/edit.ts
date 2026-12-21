import {Temporal} from '@js-temporal/polyfill'
import {field,form,check,checked,num,val,esc,select,btn,$} from './components.ts'
import {clock,instant,stamp} from '../domain/calendar.ts'
import {config,type Config,type Shock,uid} from '../domain/state.ts'
import {calendar} from '../engine/schedule.ts'
import {saturday} from '../domain/sample.ts'

const days=['T2','T3','T4','T5','T6','T7','CN']
function entries(list:Config['free']){
  return list.map(s=>days[s.day]+' '+clock(s.start)+'-'+clock(s.end%1440)+(s.shift?' ca':'')).join('\n')
}
function parse(text:string){
  return text.trim().split('\n').filter(s=>s.trim()).map(line=>{
    const m=line.trim().match(/^(T[2-7]|CN)\s+([01]\d|2[0-3]):([0-5]\d)\s*[-–]\s*([01]\d|2[0-3]):([0-5]\d)(\s+ca)?$/i)
    if(!m)throw Error('Sai dòng “'+line+'”. Dùng T2 18:00-21:00 ca')
    const start=Number(m[2])*60+Number(m[3]),end=Number(m[4])*60+Number(m[5])
    return {day:days.indexOf(m[1].toUpperCase()),start,end:end+(end<=start?1440:0),shift:!!m[6]}
  })
}
function slotRow(s:Config['free'][number]){
  return `<div class="slot">
    <select aria-label="Thứ">${days.map((d,i)=>'<option '+(s.day===i?'selected':'')+'>'+d+'</option>').join('')}</select>
    <input type="time" aria-label="Từ" required value="${clock(s.start)}">
    <input type="time" aria-label="Đến" required value="${clock(s.end%1440)}">
    <input type="checkbox" aria-label="Cho phép làm thêm" ${s.shift?'checked':''}>
    ${btn('removeRow','','X','ghost','Xóa khoảng này')}
  </div>`
}
function grid(list:Config['free']){
  return `<div class="slotHead"><span>Thứ</span><span>Từ</span><span>Đến</span><span>Ca</span></div>
    <div id="slots">${list.map(slotRow).join('')}</div>
    ${btn('addRow','Thêm giờ rảnh','Plus','wide outline')}
    <small>Đánh dấu Ca nếu có thể đi làm từ đầu khoảng đó. Giờ kết thúc sớm hơn sẽ tính sang ngày sau.</small>`
}
export function updateSlots(action:string,source?:HTMLElement){
  const list=$('#slots')
  const raw=$<HTMLTextAreaElement>('textarea[name=free]')
  if(action==='raw'){
    list.innerHTML=parse(raw.value).map(slotRow).join('')
    return
  }
  if(action==='removeRow')source?.closest('.slot')?.remove()
  if(action==='addRow'){
    const chosen=[...list.querySelectorAll('select')].map(el=>el.selectedIndex)
    const day=days.findIndex((_,i)=>!chosen.includes(i))
    list.insertAdjacentHTML('beforeend',slotRow({day:Math.max(0,day),start:1080,end:1260,shift:false}))
    list.querySelector<HTMLSelectElement>('.slot:last-child select')?.focus()
  }
  raw.value=[...list.querySelectorAll('.slot')].map(row=>{
    const [from,to,work]=row.querySelectorAll('input')
    return row.querySelector('select')!.value+' '+from.value+'-'+to.value+(work.checked?' ca':'')
  }).join('\n')
  raw.setCustomValidity('')
}
export function edit(p:Config){
  const fixed=p.fixed.length>0||p.events.length>0,lock=fixed?'disabled':''
  const blank=!p.free.length&&!p.need
  return form('edit',`<div class="editorFields">
    ${field('title','Việc cần hoàn thành',p.title,'text','required maxlength="80"')}
    <div class="grid">${field('need','Số giờ cần làm',p.need/60)}${field('reserve','Giờ dự phòng',p.reserve/60)}
    ${field('date','Thứ Hai bắt đầu',p.date,'date',lock)}${field('weeks','Số tuần (1–26)',p.weeks,'number',lock)}
    ${field('pay','Tiền mỗi ca (₫)',p.pay)}${field('minimum','Cần thu ít nhất (₫)',p.minimum)}</div>
    <h3>Giờ rảnh hằng tuần</h3>
    ${grid(p.free)}
    <details><summary>Dán lịch hoặc thêm giờ bận</summary>
      <p>Mỗi dòng một khoảng. Thêm “ca” để cho phép đi làm. Nếu chỉ nhập giờ bận, toàn bộ phần còn lại sẽ tính là giờ rảnh.</p>
      <label>Giờ rảnh<textarea name="free" rows="5" placeholder="T2 18:00-21:00 ca&#10;CN 08:00-11:00">${esc(entries(p.free))}</textarea></label>
      <label>Giờ bận và giờ ngủ<textarea name="busy" rows="2" placeholder="T2 22:00-07:00">${esc(entries(p.busy))}</textarea></label>
    </details>
    <details><summary>Ca làm, đi lại và thời gian nghỉ</summary>
    <div class="grid">${field('duration','Độ dài ca (phút)',p.duration)}
    ${field('route','Đi một chiều (phút)',p.route)}
    ${field('block','Khối bài (phút)',p.block)}
    ${field('rest','Nghỉ cuối mỗi khe (phút)',p.rest)}
    ${field('delay','Trả chậm (ngày 24h)',p.delay)}
    ${field('weight','Ưu tiên thu nhập (%)',p.weight)}</div>
    ${check('included','Ca đã gồm hai lượt di chuyển',p.included)}
    ${field('zone','Múi giờ IANA',p.zone,'text',lock)}</details>
    <details><summary>Thêm giờ, hạn phụ và sản phẩm</summary>
    <div class="grid">${field('extra','Thêm giờ từ','','datetime-local')}${field('until','Đến','','datetime-local')}
    ${field('second','Việc phụ ưu tiên (giờ)',p.second/60)}${field('due','Hạn phụ cuối ngày số',p.due)}</div>
    ${field('product','Sản phẩm để tự đối chiếu',p.product,'text')}</details>
    <details><summary>Thử khoảng tiền công</summary>
    <small>Bỏ trống khi chưa biết biên dưới hoặc trên.</small>
    <div class="grid">${field('low','Thấp (₫)',p.low)}${field('high','Cao (₫)',p.high)}</div></details>
    </div>`,blank?'Tạo lịch tuần':'Xem phương án mới')
}
export function parseTime(s:string,z:string){
  return Temporal.PlainDateTime.from(s).toZonedDateTime(z).epochMilliseconds/60000
}
export function readEdit(old:Config){
  const p=structuredClone(old)
  p.date=val('date');p.title=val('title');p.zone=val('zone')
  if(Temporal.PlainDate.from(p.date).dayOfWeek!==1)throw Error('Chọn ngày thứ Hai.')
  const start=instant(p.date,p.zone)
  if(!p.events.length&&!p.fixed.length)p.cut=start
  for(const key of ['weeks','pay','minimum','duration','block','delay','rest','route','weight','due'] as const)p[key]=num(key)
  for(const key of ['need','second','reserve'] as const)p[key]=Math.round(60*num(key))
  for(const key of ['low','high'] as const)p[key]=val(key)===''?null:num(key)
  if(!p.second)p.due=p.weeks*7
  p.included=checked('included')
  p.product=val('product')
  p.free=parse(val('free'));p.busy=parse(val('busy'))
  if(!p.free.length&&p.busy.length)p.free=days.map((_,day)=>({day,start:0,end:1440,shift:false}))
  if(val('extra')||val('until'))p.extra.push({a:parseTime(val('extra'),p.zone),b:parseTime(val('until'),p.zone)})
  p.source='Người dùng nhập'
  config.parse(p)
  const g=calendar(p)
  const positions=new Set(calendar(old).slots.filter(s=>s.shift).map(s=>s.a))
  const map=(a:number)=>a+start-instant(old.date,old.zone)
  const proposed=old.shifts.filter(a=>positions.has(a)).map(map)
  p.shifts=g.slots.filter(s=>s.shift&&proposed.includes(s.a)).map(s=>s.a)
  p.locks=p.locks.map(map)
  return config.parse(p)
}
export const eventNames=['Mất buổi học','Hỏng laptop','Chậm lương','Đổi lịch học','Học bổng','Cơ hội thực tập']
export function eventForm(p:Config){
  const e=saturday(p),date=(t:number)=>stamp(t,p.zone,'input')
  return form('event',select('what','Loại biến cố',eventNames)+
    field('known','Biết lúc',date(Math.max(p.cut,e.observedAt)),'datetime-local')+
    field('effective','Có hiệu lực',date(e.effectiveAt),'datetime-local')+
    field('end','Bận đến (bằng lúc đầu nếu chỉ đổi tiền)',date(e.end),'datetime-local')+
    '<div class="grid">'+field('cost','Chi phí ₫ (âm = nhận)',0)+field('delay','Chậm lương từ mốc này (ngày)',0)+'</div>'+
    check('all','Tạo nhánh thử cho cả ba lịch đang so sánh')+
    '<p class="muted">Khóa các buổi đã bắt đầu trước khi biết tin. Khoản chi xuất hiện trong Dòng tiền.</p>','Thử biến cố')
}
export function readEvent(p:Config):Shock{
  const time=(k:string)=>parseTime(val(k),p.zone)
  return {eventId:uid(),label:eventNames[num('what')],source:'Người dùng nhập',scope:checked('all')?'all':'branch',
    observedAt:time('known'),effectiveAt:time('effective'),end:time('end'),cost:num('cost'),delay:num('delay')}
}
