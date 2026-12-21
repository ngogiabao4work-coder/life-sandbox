import { Temporal } from '@js-temporal/polyfill'

export type Span = { a:number, b:number }
export const overlap = (s:Span,t:Span)=>s.a<t.b && s.b>t.a
export const length = (s:Span)=>s.b-s.a
export function merge(input:Span[]) {
  const list:Span[]=[]
  for (const {a,b} of input.toSorted((x,y)=>x.a-y.a || x.b-y.b)){
    if (a>=b) continue
    const last=list.at(-1)
    if (last && last.b>=a) last.b=Math.max(last.b,b)
    else list.push({a,b})
  }
  return list
}
export function subtract(input:Span[], cuts:Span[]){
  let result=merge(input)
  for(const cut of merge(cuts)){
    result=result.flatMap(s=>overlap(s,cut)
      ? [{a:s.a,b:cut.a},{a:cut.b,b:s.b}].filter(v=>v.a<v.b) : [s])
  }
  return result
}
// Revalidating branches repeatedly resolves the same civil times. Include
// date, time zone and wall-clock offset so DST boundaries stay distinct.
const instants=new Map<string,number>()
export function instant(date:string,zone:string,minutes=0){
  const key=date+'|'+zone+'|'+minutes
  const cached=instants.get(key)
  if(cached!==undefined)return cached
  const local=Temporal.PlainDate.from(date).toPlainDateTime().add({minutes})
  const result=local.toZonedDateTime(zone,{disambiguation:'compatible'}).epochMilliseconds/60000
  if(instants.size>=4096)instants.clear()
  instants.set(key,result)
  return result
}
export function local(t:number,zone:string){
  return Temporal.Instant.fromEpochMilliseconds(Math.floor(t)*60000).toZonedDateTimeISO(zone)
}
export const pad=(v:number)=>String(v).padStart(2,'0')
export const clock=(m:number)=>pad(Math.floor(m/60))+':'+pad(Math.floor(m%60))
export function stamp(t:number,z:string,fmt:'date'|'time'|'input'|'short'|'full'='full'){
  const d=local(t,z)
  const date=pad(d.day)+'/'+pad(d.month)
  const time=clock(d.hour*60+d.minute)
  if(fmt==='date')return date+'/'+d.year
  if(fmt==='time')return time
  if(fmt==='input')return d.toPlainDate().toString()+'T'+time
  if(fmt==='short')return date
  return ['','T2','T3','T4','T5','T6','T7','CN'][d.dayOfWeek]+' '+date+' · '+time
}
export function splitDays(s:Span,z:string){
  const days:Span[]=[]
  for(let a=s.a;a<s.b;){
    const next=local(a,z).startOfDay().add({days:1}).epochMilliseconds/60000
    const b=Math.min(next,s.b)
    days.push({a,b})
    a=b
  }
  return days
}
export const hours=(m:number)=> (m<0?'−':'')+(Math.abs(m)>=60?Math.floor(Math.abs(m)/60)+' giờ':'')+
  (m%60?' '+Math.floor(Math.abs(m)%60)+' phút':m===0?'0 giờ':'')
