import type {Plan} from './schedule.ts'
import {length,overlap,subtract} from '../domain/calendar.ts'

// Replay concrete intervals and bank entries without the allocator or search scores.
export function verify(r:Plan) {
  const {p,tasks}=r
  let prev=r.start,main=0,other=0,buffer=0,income=0,jobs=0
  const ids=new Set<string>()
  const free=subtract(r.slots,tasks.filter(t=>t.kind==='work'))
  const planned=tasks.filter(t=>t.kind==='work'&&t.a>=p.cut).map(t=>t.a)
  if(planned.length!==p.shifts.length||!p.shifts.every(t=>planned.includes(t)))return false
  for(const t of tasks){
    if(t.a<prev || t.b<=t.a || t.b>r.end||ids.has(t.id))return false
    prev=t.b
    ids.add(t.id)
    if(t.kind==='lost')continue
    if(r.removed.some(c=>overlap(t,c)))return false
    const past=t.a<p.cut
    if(!past){
      if(t.kind==='work'){
        const slot=r.slots.find(s=>s.a===t.a&&s.b>=t.b)
        if(!slot)return false
        if(!slot.shift||slot.a!==t.a||t.b-t.a!==p.duration+(p.included?0:2*p.route)||!p.shifts.includes(t.a)||t.pay!==p.pay)return false
        const delay=p.events.filter(e=>e.effectiveAt<=t.b).reduce((n,e)=>n+e.delay,p.delay)
        if(t.paidAt!==t.b+1440*delay)return false
      }else if(!free.some(s=>s.a<=t.a&&s.b-p.rest>=t.b)||length(t)%p.block)return false
    }
    if(t.kind==='work'){
      jobs++
      if(t.paidAt<=r.end)income+=t.pay
    }
    if(t.kind==='study')main+=length(t)
    if(t.kind==='second'){
      if(t.b>r.due)return false
      other+=length(t)
    }
    if(t.kind==='spare'&&!past)buffer+=length(t)
  }
  for(const entry of p.records??[]){
    main+=entry.minutes
    if(entry.cash!==null)income+=entry.cash
    for(const t of tasks){
      if(t.kind==='study'&&overlap(entry,t))main-=Math.min(entry.b,t.b)-Math.max(entry.a,t.a)
      if(entry.cash!==null&&t.paidAt>entry.a&&t.paidAt<=entry.b)income-=t.pay
    }
  }
  return main===r.main && main<=p.need && other===r.other && other<=p.second && income===r.income &&
    buffer===r.buffer && jobs===r.jobs.length && p.locks.every(a=>tasks.some(t=>t.a===a&&t.kind==='work')) &&
    r.valid===(income>=p.minimum&&main===p.need&&other===p.second&&buffer>=p.reserve)
}
