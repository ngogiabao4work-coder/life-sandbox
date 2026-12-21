import {z} from 'zod'
import {length,merge,overlap,type Span} from '../domain/calendar.ts'
import {atTime,freeze,type Plan} from './schedule.ts'
import {config,uid,task} from '../domain/state.ts'
const amount=z.number().int().nonnegative().max(1e13)
export const commitment=z.strictObject({
  id:z.string().regex(/^[a-zA-Z0-9_-]{1,60}$/),branch:z.string(),at:amount,week:amount,a:amount,b:amount,
  expected:amount,goal:amount,money:amount,prior:amount,tasks:z.array(task).max(1500),
  note:z.string().max(500),stop:z.string().max(500),
  reviews:z.array(z.strictObject({id:z.string(),at:amount,minutes:amount.max(12000).nullable(),cash:amount.nullable(),
    reason:z.string().max(500),coverage:amount.max(100)})).max(200)
})
export type Commitment=z.infer<typeof commitment>
export function commit(r:Plan,branch:string,week:number,note:string,stop:string):Commitment{
  const a=r.weeks[week],b=r.weeks[week+1]
  const tasks=r.tasks.filter(t=>t.a<b&&t.b>a&&!['spare','lost'].includes(t.kind))
    .map(t=>({...t,a:Math.max(a,t.a),b:Math.min(b,t.b)}))
  const expected=tasks.filter(t=>t.kind==='study').reduce((n,t)=>n+length(t),0)
  const prior=atTime(r,a).done
  const money=r.jobs.filter(t=>t.paidAt>a&&t.paidAt<=b).reduce((s,t)=>s+t.pay,0)
  return {id:uid(),branch,at:Date.now(),a,b,tasks,expected,prior,goal:r.p.need,money,week,note,stop,reviews:[]}
}
export function review(c:Commitment,minutes:number|null,cash:number|null,reason:string,coverage:number,id=uid()){
  if(c.reviews.some(v=>v.id===id))return c
  if(minutes!==null&&minutes>c.b-c.a)throw Error('Số giờ vượt độ dài tuần.')
  return commitment.parse({...c,reviews:[...c.reviews,{id,at:Date.now(),minutes,cash,reason,coverage}]})
}
export function adapt(r:Plan,c:Commitment){
  const v=c.reviews.at(-1)
  if(!v||v.minutes===null)throw Error('Thiếu số giờ thực tế.')
  if(c.b<=r.p.cut)throw Error('Tuần thuộc lịch sử. Tạo nhánh từ mốc sớm hơn.')
  const next=freeze(r,c.b)
  const minutes=Math.min(c.goal-c.prior,v.minutes)
  next.records=[...(next.records??[]),{a:c.a,b:c.b,minutes,cash:v.cash}]
  // Preserve real minutes. If the remaining hours no longer fit the old
  // block, use the largest divisor it shares with the observed duration.
  let divisor=next.block,remainder=minutes
  while(remainder)[divisor,remainder]=[remainder,divisor%remainder]
  next.block=divisor
  return config.parse(next)
}
export function result(c:Commitment){
  const actual=c.reviews.at(-1)?.minutes
  if(actual==null)return null
  return {actual,delta:actual-c.expected,left:Math.max(0,c.goal-c.prior-actual)}
}
export const session=z.strictObject({id:z.string().max(120),a:amount,b:amount,category:z.string().max(80),
  zone:z.string().max(80),source:z.string().max(80),coverage:amount.max(100)})
  .refine(t=>t.a<t.b&&t.b-t.a<=1440&&t.a>1000000&&t.b<120000000)
export type Session=z.infer<typeof session>
export function parseLog(raw:string,mapping:string){
  const keys=['id','a','b','zone','source','category','coverage']
  const names=mapping.split(',').map(v=>v.trim())
  const [head,...rows]=raw.trim().split(/\r?\n/)
  const columns=head.split(',').map(v=>v.trim())
  const obj=raw.trim().startsWith('{')?JSON.parse(raw):{version:1,sessions:rows.map(row=>{
    const data=row.split(',')
    return Object.fromEntries(columns.map((name,i)=>[name,data[i]]))
  })}
  if(obj.version!==1||!Array.isArray(obj.sessions)||obj.sessions.length>5000)throw Error('Cần phiên bản 1 và tối đa 5.000 phiên.')
  return obj.sessions.map((v:Record<string,string>)=>{
    const fields=Object.fromEntries(keys.map((key,i)=>[key,v[names[i]]]))
    const date=(val:string)=>{
      if(/^\d+$/.test(String(val)))return Number(val)
      if(!/(Z|[+-]\d\d:\d\d)$/.test(val))throw Error('Dùng phút Unix hoặc ISO có múi giờ.')
      return Date.parse(val)/60000
    }
    new Intl.DateTimeFormat('vi',{timeZone:fields.zone})
    return session.parse({...fields,a:date(fields.a),b:date(fields.b),coverage:Number(fields.coverage)})
  }) as Session[]
}
export function unique(list:Session[]){
  const sessions=new Map<string,Session>()
  for(const v of list){
    const key=JSON.stringify([v.source,v.id])
    const old=sessions.get(key)
    if(old&&JSON.stringify(old)!==JSON.stringify(v))throw Error('Mã phiên trùng với nội dung khác.')
    sessions.set(key,v)
  }
  return [...sessions.values()]
}
export function coverage(list:Session[],span:Span){
  return merge(unique(list).filter(t=>overlap(t,span)&&t.coverage>0&&!/pause|sleep|ngủ|dừng/i.test(t.category))
    .map(t=>({a:Math.max(span.a,t.a),b:Math.min(span.b,t.b)}))).reduce((s,t)=>s+length(t),0)
}
export function median(data:number[]){
  const a=data.toSorted((x,y)=>x-y)
  return (a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2
}
export function backtest(data:(number|null)[],expected:number){
  const past:number[]=[]
  return data.flatMap((actual,week)=>{
    if(actual===null)return []
    const row={week,actual,original:expected,last:past.at(-1),median:median(past.slice(-4))}
    past.push(actual)
    return past.length>=5?[row]:[]
  })
}
