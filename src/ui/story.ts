import {atTime,type Plan} from '../engine/schedule.ts'
import {hours,local,stamp} from '../domain/calendar.ts'
import {btn,esc,icon} from './components.ts'
import {outfits} from '../scene/routine.ts'

export function moments(r:Plan,w:number){
  const start=r.weeks[w],end=r.weeks[w+1]
  const day=local(start,r.p.zone)
  const out=new Set<number>()
  const tasks=r.tasks.filter(task=>task.a<end&&task.b>start)
  for(let i=0;i<7;i++){
    const a=day.add({days:i}).epochMilliseconds/60000
    const b=day.add({days:i+1}).epochMilliseconds/60000
    const task=tasks.find(x=>x.a<b&&x.b>a)
    const shock=r.p.events.find(e=>e.effectiveAt>=a&&e.effectiveAt<b)
    if(shock)out.add(Math.max(shock.observedAt,shock.effectiveAt))
    if(task){
      out.add(Math.max(a,task.a))
      if(task.kind==='work'&&task.route&&task.a+task.route>=a&&task.a+task.route<b)out.add(task.a+task.route)
    }else if(!shock)out.add(a+(i%3===0?23:12)*60)
  }
  out.add(end-1)
  return [...out].filter(t=>t>=start&&t<end).sort((a,b)=>a-b)
}

export function reel(i:number,total:number,week:number,playing:boolean){
  const last=i===total-1
  return btn('frame:-1','','ChevronLeft','ghost','Cảnh trước')+
    '<div class="filmLabel"><b>Tuần '+(week+1)+' · '+(last?'Cuối tuần':'Cảnh '+(i+1)+' / '+total)+'</b>'+
    '<div class="filmTicks">'+Array.from({length:total},(_,j)=>'<i class="'+(j<=i?'seen':'')+'"></i>').join('')+'</div></div>'+
    btn('filmPlay','',playing?'Pause':'Play','ghost',playing?'Dừng ở cảnh này':'Phát tiếp')+
    (last?btn('review','Nhật ký','CalendarCheck','primary'):btn('frame:1','','ChevronRight','ghost','Cảnh sau'))+
    btn('endFilm','','X','ghost','Đóng xem nhanh')
}
export function progressView(r:Plan,t:number,cash:(v:number)=>string){
  const now=atTime(r,t)
  const need=r.p.need
  const ratio=need?Math.max(0,Math.min(1,now.done/need)):0
  return '<h3>'+esc(r.p.title)+' · '+stamp(t,r.p.zone)+'</h3>'+
    '<div class="garden">'+Array.from({length:10},(_,i)=>'<span class="'+(ratio*10>=i+1?'blooms':'')+'">'+icon('Flower2',23)+'</span>').join('')+'</div>'+
    '<p>Theo lịch đến lúc này, bạn đã làm '+hours(Math.floor(now.done))+' trong '+hours(need)+' cho mục tiêu chính và nhận '+cash(now.paid)+'.</p>'+
    (need?'<small>Mỗi bông hoa trước hiên nở khi bạn hoàn thành thêm 10% theo mô phỏng.</small>':'')+
    '<h3>Đến cuối từng tuần</h3>'+r.weeks.slice(1).map((time,index)=>{
      const {paid,done}=atTime(r,time)
      return btn('jump:'+(time-1),'<span>Tuần '+(index+1)+' · '+stamp(time-1,r.p.zone,'short')+'<small>'+hours(Math.floor(done))+' đã làm · '+cash(paid)+' đã nhận</small></span>'+icon('ChevronRight'),undefined,'listItem')
    }).join('')+btn('review','Ghi kết quả thực tế','NotebookPen','wide primary')
}
export function customize(outfit:number,weather:number){
  return '<h3>Màu áo</h3><div class="wardrobe">'+outfits.map((o,i)=>btn('coat:'+i,'<i style="background:'+o.coat+'"></i>'+o.name,undefined,i===outfit?'chosen':'')).join('')+'</div>'+
    '<h3>Thời tiết trong cảnh</h3><div class="row">'+['Theo ngày','Trời quang','Mưa'].map((v,i)=>btn('sky:'+i,v,i===2?'CloudRain':'Sun',i===weather?'chosen':'')).join('')+
    '</div><p>Thời tiết là hiệu ứng minh họa. Để thay đổi giờ rảnh khi trời mưa, chọn Thử biến cố.</p>'+
    btn('events','Thử biến cố','Zap','wide')+btn('close','Về đảo','TreePalm','wide primary')
}
