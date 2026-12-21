import {z} from 'zod'
import {instant} from './calendar.ts'
const number=(max=100000000000,min=0)=>z.number().int().min(min).max(max)
const time=number(120000000,1)
const name=z.string().trim().min(1).max(120)
const id=z.string().regex(/^[a-zA-Z0-9_-]{1,60}$/)
const span=z.object({a:time,b:time}).refine(s=>s.b>s.a,'Khoảng cần kết thúc sau lúc bắt đầu')
export const model='1.0.0'
export const eventSchema=z.strictObject({
  eventId:id, observedAt:time,effectiveAt:time,end:time, cost:number(1e11,-1e11), delay:number(365),
  label:name,source:name,scope:z.enum(['all','work','branch'])
}).refine(e=>e.end>=e.effectiveAt,'Sai khoảng biến cố')
export type Shock=z.infer<typeof eventSchema>
export const task=z.strictObject({
  a:time,b:time,kind:z.enum(['study','work','spare','second','lost']),id,
  pay:number(),paidAt:time,route:number(1440)
}).refine(t=>t.a<t.b && t.paidAt>=t.b)
export type Task=z.infer<typeof task>
const record=z.strictObject({a:time,b:time,minutes:number(11520),cash:number(1e13).nullable()})
export function corrections(p:{fixed:Task[],records?:z.infer<typeof record>[]}){
  return (p.records??[]).map(({a,b,minutes,cash})=>{
    let expected=0,received=0
    for(const t of p.fixed){
      if(t.kind==='study')expected+=Math.max(0,Math.min(b,t.b)-Math.max(a,t.a))
      if(t.paidAt>a&&t.paidAt<=b)received+=t.pay
    }
    return {at:b,minutes:minutes-expected,cash:cash===null?0:cash-received}
  })
}
const rule=z.strictObject({day:number(6),start:number(1439),end:number(2880,1),shift:z.boolean()})
  .refine(r=>r.start<r.end && r.end-r.start<=1440,'Giờ kết thúc sai')
export const config=z.strictObject({
  date:z.iso.date().refine(d=>d>='2000-01-01'&&d<'2100-01-01'),zone:name,
  weeks:number(26,1),title:name,need:number(300000),second:number(300000),
  due:number(182,1),block:number(1440,1),reserve:number(300000),minimum:number(),
  pay:number(),initial:number(1e11,-1e11),delay:number(365),route:number(360),
  included:z.boolean(),duration:number(1440,1),rest:number(720),
  free:z.array(rule).max(42),busy:z.array(rule).max(42),extra:z.array(span).max(100),
  events:z.array(eventSchema).max(80),fixed:z.array(task).max(1500),
  records:z.array(record).max(26).optional(),
  cut:time, shifts:z.array(time).max(500),locks:z.array(time).max(500),
  seed:number(2147483647),policy:z.enum(['keep','repair']),source:name,
  weight:number(100),product:z.string().max(120),low:number().nullable(),high:number().nullable()
}).superRefine((p,ctx)=>{
  function issue(message:string){ctx.addIssue({code:'custom',message})}
  try{
    const start=instant(p.date,p.zone),end=instant(p.date,p.zone,p.weeks*10080)
    if(p.cut<start||p.cut>end||p.due>p.weeks*7) issue('Mốc khóa hoặc hạn phụ nằm ngoài kỳ.')
    if(p.events.some(e=>e.observedAt<start||e.observedAt>end||e.effectiveAt>=end||e.end<start)) issue('Biến cố ngoài kỳ.')
    if(new Set(p.events.map(e=>e.eventId)).size!==p.events.length)issue('Trùng mã biến cố')
    if(p.fixed.some(t=>t.a<start||t.a>=p.cut||t.b>end)||new Set(p.fixed.map(t=>t.id)).size!==p.fixed.length)issue('Sai lịch khóa')
    if(p.records?.length){
      const bounds=Array.from({length:p.weeks+1},(_,i)=>instant(p.date,p.zone,10080*i))
      let prev=start
      for(const row of p.records){
        if(row.a<prev||row.b>p.cut||row.b!==bounds[bounds.indexOf(row.a)+1]||row.minutes>row.b-row.a)issue('Sai thứ tự tuần thực tế.')
        prev=row.b
      }
    }
    if(p.locks.some(t=>!p.shifts.includes(t))||new Set(p.shifts).size!==p.shifts.length)issue('Sai khóa ca')
  }catch{issue('Kiểm tra ngày và múi giờ')}
  if(p.fixed.some(t=>t.kind!=='work'&&t.pay!==0))issue('Sai khoản thu ở lịch sử')
  const confirmed=p.fixed.filter(t=>t.kind==='study').reduce((n,t)=>n+t.b-t.a,0)+corrections(p).reduce((s,x)=>s+x.minutes,0)
  const secondary=p.fixed.filter(t=>t.kind==='second').reduce((n,t)=>n+t.b-t.a,0)
  if(secondary>p.second||confirmed>p.need)issue('Mục tiêu thấp hơn giờ đã khóa')
  if((p.need-confirmed)%p.block||(p.second-secondary)%p.block)issue('Chọn khối phút chia hết phần còn lại.')
  if(p.included && p.route*2>=p.duration)issue('Đi về phải ngắn hơn ca')
  if(p.need%p.block || p.second%p.block)issue('Mục tiêu phải chia hết cho khối phút')
  if(p.low!==null && p.high!==null && p.low>p.high)issue('Biên thấp vượt biên cao')
})
export type Config=z.infer<typeof config>
export const scenario=z.strictObject({id,parent:id.nullable(),name,at:time,model:z.literal(model),p:config})
export type Scenario=z.infer<typeof scenario>
export const uid=()=>crypto.randomUUID()
