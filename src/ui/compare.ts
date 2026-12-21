import {activityName,btn,table,delta,esc,message,field,form,icon,planName} from './components.ts'
import {atTime,schedule,cost,type Plan,firstDifference} from '../engine/schedule.ts'
import type {solve} from '../engine/solver.ts'
import {stamp,hours,length} from '../domain/calendar.ts'
import type {Branch} from '../engine/branches.ts'
import {labels} from '../adapters/export.ts'

type Money=(v:number)=>string
export function weekView(r:Plan,w:number,cash:Money){
  const {p}=r,a=r.weeks[w],b=r.weeks[w+1]
  const between=(t:number)=>a<=t&&t<b
  const tasks=r.tasks.filter(t=>t.b>a&&t.a<b)
  const jobs=r.slots.filter(s=>s.shift&&between(s.a))
  const toggle=(at:number)=>{
    const work=p.shifts.includes(at),locked=p.locks.includes(at)
    return '<div class="slotButtons">'+(locked?'':btn('shift:'+at,work?'Bỏ ca':'Thêm ca',undefined,'switchShift'))+
      (work?btn('lock:'+at,'',locked?'Lock':'LockOpen','ghost',locked?'Mở khóa':'Khóa ca'):'')+'</div>'
  }
  const rows=tasks.map(t=>{
    const kind=t.kind==='study'?esc(p.title):labels[t.kind]
    const time=stamp(t.a,p.zone)+' – '+stamp(t.b,p.zone,'time')
    const row=btn('jump:'+t.a,'<i class="'+t.kind+'"></i><span><b>'+kind+'</b><small>'+time+'</small></span>',undefined,'session')
    return {a:t.a,html:'<div class="sessionRow">'+row+(t.a<p.cut?icon('Lock',16):
      jobs.some(s=>s.a===t.a)?toggle(t.a):'<small>'+hours(length(t))+'</small>')+'</div>'}
  })
  for(const slot of jobs.filter(s=>!tasks.some(t=>t.a===s.a))){
    rows.push({a:slot.a,html:'<div class="sessionRow">'+btn('jump:'+slot.a,stamp(slot.a,p.zone),undefined,'session')+toggle(slot.a)+'</div>'})
  }
  return `<div class="row spread">${btn('week:'+Math.max(0,w-1),'','ChevronLeft','','Tuần trước')}
    <strong>Tuần ${w+1} · ${stamp(a,p.zone,'short')} – ${stamp(b-1,p.zone,'short')}</strong>
    ${btn('week:'+Math.min(w+1,p.weeks-1),'','ChevronRight','','Tuần sau')}</div>
    <p>${r.counts[w]} ca làm · ${cash(tasks.filter(t=>between(t.a)).reduce((n,t)=>n+t.pay,0))} tiền công</p>
    <small>Cả kỳ có ${hours(r.capacity)} cho bài và dự phòng. Đã xếp ${hours(r.main+r.other)} làm bài.</small>
    ${p.events.filter(e=>between(e.effectiveAt)).map(e=>btn('jump:'+e.effectiveAt,esc(e.label)+' · '+stamp(e.effectiveAt,p.zone),'Zap','warn wide')).join('')}
    ${rows.sort((x,y)=>x.a-y.a).map(row=>row.html).join('')||'<p>Tuần này chưa có buổi nào. Thêm khung giờ rảnh để bắt đầu xếp lịch.</p>'}
    ${jobs.length?'<p class="muted">Thêm hoặc bỏ ca để thử lịch mới. Khóa những ca bạn đã nhận để giữ lại khi tìm lịch.</p>':''}
    ${btn('edit','Sửa giờ rảnh và mục tiêu','Pencil','wide')}
    ${r.valid?btn('review','Chốt tuần này','CalendarCheck','wide primary'):btn('quickSolve','Tìm cách sửa lịch','Target','wide primary')}`
}
export function explain(r:Plan,cash:Money,t:number,focus:string){
  const {p}=r,now=atTime(r,t)
  const done=r.main+r.other
  const earnings=`<h3>Tiền nhận trước hoặc đúng hạn</h3>
    <p>${r.jobs.length} ca · công ${cash(r.earned)} − phải thu sau hạn ${cash(r.earned+r.corrected-r.income)} ${r.corrected?delta(r.corrected,cash)+' thực nhận điều chỉnh':''} = <b>${cash(r.income)}</b>.</p>
    <p>Đến ${stamp(t,p.zone)} đã nhận ${cash(now.paid)} theo mô phỏng. Mục tiêu ${cash(p.minimum)}.</p>
    <details><summary>Xem từng lần thanh toán</summary>${table(['Ca','Nhận lúc','Tiền'],r.jobs.map(j=>[btn('jump:'+j.a,stamp(j.a,p.zone)),stamp(j.paidAt,p.zone),cash(j.pay)]))}</details>`
  const capacity=`<h3>Phút có thể dùng</h3>
    <p>${hours(r.slots.reduce((n,s)=>n+length(s),0))} rảnh từ mốc khóa, trừ ${hours(p.shifts.length*cost(p))} đi làm, nghỉ và phần lẻ dưới ${p.block} phút. Cộng phần bài đã khóa.</p>
    <p>Sức chứa ${hours(r.capacity)} = ${hours(done)} đã xếp + ${hours(r.buffer)} dự phòng. Cần ${hours(p.need+p.second)}. Hạn ${stamp(r.end,p.zone)}.</p>
    <p>${esc(p.title)} đã xếp ${hours(r.main)} · việc phụ ${hours(r.other)} / ${hours(p.second)}. ${r.missing?'Còn thiếu '+hours(r.missing):r.finish?'Xong '+stamp(r.finish,p.zone):''}</p>
    <p>Cần giữ ${hours(p.reserve)} dự phòng. ${r.buffer>=p.reserve?'Đạt mức giờ trống.':'Hụt '+hours(p.reserve-r.buffer)+'.'}</p>`
  const payCount=r.jobs.filter(j=>j.a>=p.cut&&j.paidAt<=r.end).length
  const fixed=r.income-payCount*p.pay
  const threshold=payCount?Math.max(0,Math.ceil((p.minimum-fixed)/payCount)):null
  return `<div class="state ${r.valid?'':'warn'}">${message(r,cash)}</div>
    ${r.adjusted.map(v=>'<p>Đối chiếu đến '+stamp(v.at,p.zone)+' · '+delta(v.minutes,hours)+' bài · '+delta(v.cash,cash)+' thực nhận. Từng buổi quá khứ hiển thị theo kế hoạch.</p>').join('')}
    <small>${esc(p.source)} · ${stamp(p.cut,p.zone)} · ${esc(p.zone)}</small>
    ${focus==='pay'?earnings+capacity:capacity+earnings}
    <h3>Độ nhạy của lịch này</h3>
    <p>${threshold===null?'Không còn ca trả trong kỳ để thay đơn giá.':'Để đạt mức thu, mỗi ca mới cần ít nhất '+cash(threshold)+'.'}</p>
    ${table(['Biên thử','Thu','Điều kiện tiền'],[p.low,p.pay,p.high].map((v,i)=>[(['Thấp','Thường','Cao'][i]),v===null?'Chưa biết':cash(fixed+payCount*v),v===null?'—':fixed+payCount*v>=p.minimum?'Đạt':'Thiếu']))}
    ${p.events.map(e=>`<p>${esc(e.label)} · biết ${stamp(e.observedAt,p.zone)} · hiệu lực ${stamp(e.effectiveAt,p.zone)} – ${stamp(e.end,p.zone)}</p>`).join('')}
    ${!r.valid?btn('latest','Mốc cuối còn sửa được','Timer','wide outline'):''}
    ${btn('schedule','Xem từng buổi','CalendarDays','wide')}${btn('edit','Thay giả định','Pencil','wide')}`
}
export function compare(list:Branch[],time:number,cash:Money,atCursor:(b:Branch)=>Plan){
  const plans=list.map(b=>schedule(b.p))
  const base=plans[0]
  const best=plans.reduce((best,r,i)=>r.valid&&(best<0||r.income>plans[best].income)?i:best,-1)
  const same=plans.every(r=>r.start===base.start&&r.end===base.end)
  const moneyOnly=list.every(x=>x.p.pay===0)&&list.some(x=>x.budget.rent||x.budget.salary||x.budget.tuition)
  const names=list.map(b=>esc(planName(b.name)))
  if(list.length===1)return '<p>Bạn đang có một lịch. Hãy tạo thêm phương án để so thời gian và tiền thu được.</p>'+
    btn('solve','Tìm lịch theo mục tiêu','Target','wide primary')+btn('fork','Tự tạo phương án','GitBranch','wide')
  const tradeoff=best>0&&base.valid&&plans[best].income>base.income
    ?' So với '+names[0]+', bạn thu thêm '+cash(plans[best].income-base.income)+
      ' và còn '+hours(plans[best].buffer)+' dự phòng ('+delta(plans[best].buffer-base.buffer,hours)+').':''
  const lead=moneyOnly?'Để so tiền thuê hoặc tiền lương theo tháng, hãy mở Dòng tiền.':
    !same?'Các kỳ dài khác nhau. Kiểm tra ngày và số tuần trước khi so thu nhập.':
    best<0?'Chưa có phương án nào đạt mọi điều kiện.':
    '<b>'+names[best]+'</b> đạt mục tiêu với '+cash(plans[best].income)+'.'+tradeoff
  return '<div class="state '+(best<0||!same?'warn':'')+'"><span>'+lead+'</span></div>'+
    (moneyOnly?btn('cash','Xem dòng tiền','Wallet','wide outline'):btn('split','Đặt hai cảnh cạnh nhau','Camera','wide outline'))+
    plans.map((r,i)=>{
      const now=atTime(atCursor(list[i]),time),diff=firstDifference(base,r)
      const summary=r.valid?'Đủ điều kiện':message(r,cash)
      return `<section class="card planChoice">
      <div class="row spread"><strong>${names[i]}</strong>${btn('pick:'+list[i].id,'Xem lịch','ArrowRight','textlink')}</div>
      <div class="figures"><span>Thu nhập<b>${cash(r.income)}</b></span><span>Giờ có thể dùng<b>${hours(r.capacity)}</b></span><span>Dự phòng<b>${hours(r.buffer)}</b></span></div>
      <p class="${r.valid?'':'conflict'}">${summary}</p>
      ${i?'<small>So với '+names[0]+' · '+delta(r.income-base.income,cash)+' · '+delta(r.buffer-base.buffer,hours)+' dự phòng</small>':''}
      <details><summary>Đang làm gì lúc ${stamp(time,r.p.zone)}?</summary>
      ${esc(activityName(now))} · đã nhận ${cash(now.paid)} · ${r.jobs.length} ca cả kỳ.</details>
      ${diff?btn('diff:'+list[i].id,'Khác từ '+stamp(diff,r.p.zone),'Clock3','textlink'):''}
    </section>`
    }).join('')+btn('branches','Chọn các lịch để so sánh','GitBranch','wide')+btn('csv','Xuất bảng CSV','Download','wide')
}
export function goal(r:Plan){
  return '<p>Xếp đủ <b>'+hours(r.p.need+r.p.second)+'</b> trước '+stamp(r.end,r.p.zone)+'. Ưu tiên mức thu cao nhất, sau đó chọn lịch xong sớm.</p>'+
    form('solve',`<div class="grid">${field('minimum','Thu ít nhất (₫)',r.p.minimum)}${field('reserve','Giữ lại (giờ)',r.p.reserve/60)}</div>
    ${field('pay','Tiền cho mỗi ca mới (₫)',r.p.pay)}
    <details><summary>Điều chỉnh phương án cân bằng</summary>${field('weight','Ưu tiên thu nhập (0–100%)',r.p.weight)}
    <small>Tăng để ưu tiên tiền. Giảm để ưu tiên thời gian trống.</small></details>`,'Tìm lịch')+btn('edit','Đổi giờ rảnh và hạn chót','Pencil','wide')
}
export function solutions(r:Plan,data:ReturnType<typeof solve>,cash:Money){
  const {options,alternatives,minCount,maxCount,extra}=data
  const no=!options.length
  return `<div class="state ${no?'warn':''}">${data.status}</div>
    <small>Chỉ đổi ca trong giờ đã khai báo · khóa đến ${stamp(r.p.cut,r.p.zone)}</small>
    ${data.near&&maxCount!==null&&!data.limited&&data.near.buffer<r.p.reserve?'<p>Với '+data.near.count+' ca, dự phòng nhiều nhất '+hours(data.near.buffer)+', còn thiếu '+hours(r.p.reserve-data.near.buffer)+'.</p>':''}
    ${no&& !data.limited?`<p>${isFinite(minCount)?'Cần ít nhất '+minCount+' ca':'Không thể đạt thu nhập với đơn giá này'} / ${maxCount===null?'không đủ thời gian dù chỉ giữ các ca khóa':'tối đa '+maxCount+' ca khi giữ đủ giờ và dự phòng'}.</p>
    ${data.uncollected?'<p>Chỉ nhận được tối đa '+cash(data.maxIncome)+' đúng hạn. Ca trả sau hạn chưa giúp đạt mức thu.</p>':''}
    ${extra!==null?'<p>Cần thêm ít nhất '+hours(extra)+' hữu dụng. Chỉ tính khi bạn chỉ ra khoảng mới.</p>'+btn('relax','Thêm giờ rảnh','Plus'):''}
    <h3>Thử nới riêng từng điều kiện</h3>`:''}
    ${[...options,...alternatives].map((x,i)=>{
      const changed=x.p.shifts.filter(a=>!r.p.shifts.includes(a)).length+r.p.shifts.filter(a=>!x.p.shifts.includes(a)).length
      const label=no?(x.p.minimum<r.p.minimum?'Hạ mức thu xuống '+cash(x.p.minimum)+' (giảm '+cash(r.p.minimum-x.p.minimum)+')':'Hạ dự phòng xuống '+hours(x.p.reserve)+' (giảm '+hours(r.p.reserve-x.p.reserve)+')'):i===0?(data.limited?'Lịch đang có':'Thu nhập cao nhất'):i===options.length-1?'Giữ giờ trống':'Cân bằng'
      return `<div class="card"><strong>${label}</strong>
        <h3>${x.jobs.length} ca · ${cash(x.income)} · dư ${hours(x.buffer)}</h3>
        <p>${x.finish?'Xong '+stamp(x.finish,x.p.zone):''}</p>
        <p>Đổi ${changed} ca · ${delta(x.income-r.income,cash)} · ${delta(x.buffer-r.buffer,hours)} dự phòng so với nhánh hiện tại.</p>
        ${changed?'<details><summary>Những ca cần đổi</summary><small>'+r.p.shifts.filter(a=>!x.p.shifts.includes(a)).map(a=>'Bỏ '+stamp(a,r.p.zone)).concat(x.p.shifts.filter(a=>!r.p.shifts.includes(a)).map(a=>'Thêm '+stamp(a,r.p.zone))).join(' · ')+'</small></details>':''}
        ${btn('accept:'+i,no?'Thử mức này':'Dùng lịch này','ArrowRight',i===0?'wide primary':'wide outline')}</div>`
    }).join('')}
    ${data.limited?btn('more','Tính tiếp','Play','wide'):''}
    ${btn('solve','Thay điều kiện','Settings2','wide')}`
}
