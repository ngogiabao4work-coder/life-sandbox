import {instant,length,subtract,overlap,type Span} from '../domain/calendar.ts'
import {corrections,type Config,type Task} from '../domain/state.ts'

export type Slot=Span & {shift:boolean,week:number}
export type Grid={start:number,end:number,due:number,weeks:number[],slots:Slot[],removed:Span[]}
export const cost=(p:Config)=>p.duration+(p.included?0:p.route*2)
export const floorBlock=(v:number,p:Config)=>Math.max(0,Math.floor(v/p.block)*p.block)
export function calendar(p:Config):Grid{
  const cache=new Map<number,number>()
  function at(m:number){
    if(!cache.has(m))cache.set(m,instant(p.date,p.zone,m))
    return cache.get(m)!
  }
  const weeks=Array.from({length:p.weeks+1},(_,i)=>at(i*10080))
  const start=weeks[0],end=weeks[p.weeks],due=at(p.due*1440)
  function repeat(rules:Config['free']){
    return weeks.slice(0,-1).flatMap((_,w)=>rules.map(r=>{
      const offset=w*10080+r.day*1440
      return {a:at(offset+r.start),b:Math.min(at(offset+r.end),end),week:w,shift:r.shift}
    })).filter(s=>s.a<s.b)
  }
  const raw=repeat(p.free),busy=repeat(p.busy)
  const cuts=p.events.filter(e=>e.end>e.effectiveAt).map(e=>({a:e.effectiveAt,b:e.end}))
  const base=subtract([...raw,...p.extra.map(s=>({a:Math.max(s.a,start),b:Math.min(s.b,end)}))],busy)
  const removed=subtract(base,subtract(base,cuts))
  const available=subtract(base,[...cuts,{a:start,b:p.cut},...p.fixed])
  const candidates=raw.filter(r=>r.shift).sort((x,y)=>x.a-y.a)
  const slots:Slot[]=[]
  // Each recurring shift is anchored to the start of its window. Reject ambiguous overlap.
  for (const span of available){
    let a=span.a
    const week=(t:number)=>weeks.findLastIndex(v=>v<=t)
    for (const r of candidates){
      const b=r.a+cost(p)
      if (r.a<span.a || b>Math.min(span.b,r.b))continue
      if(r.a<a)throw Error('CA_TRÙNG · Hai ca khả dụng trùng nhau. Sửa giờ bắt đầu hoặc đi lại.')
      if(r.a>a){
        const before=slots.at(-1)
        if(before?.shift && before.b===a)before.b=r.a
        else slots.push({a,b:r.a,shift:false,week:week(a)})
      }
      slots.push({a:r.a,b,shift:true,week:r.week})
      a=b
    }
    if(a<span.b){
      const before=slots.at(-1)
      if(before?.shift && before.b===a)before.b=span.b
      else slots.push({a,b:span.b,shift:false,week:week(a)})
    }
  }
  if(slots.filter(s=>s.shift).length>500 || slots.length>1200)throw Error('Quá nhiều khe, hãy rút ngắn kỳ.')
  return {start,end,due,weeks,slots,removed}
}
export function payTime(p:Config,b:number){
  return b+1440*(p.delay+p.events.reduce((n,e)=>n+(e.effectiveAt<=b?e.delay:0),0))
}
export function work(p:Config,s:Span):Task{
  return {...{a:s.a,b:s.b},kind:'work',id:'w'+s.a,pay:p.pay,paidAt:payTime(p,s.b),route:p.route}
}
export function initial(p:Config){
  const done=(kind:Task['kind'])=>p.fixed.filter(t=>t.kind===kind).reduce((n,t)=>n+length(t),0)
  const actual=corrections(p)
  return {main:done('study')+actual.reduce((s,x)=>s+x.minutes,0),other:done('second'),buffer:0,
    finish:Math.max(p.fixed.filter(t=>t.kind==='study'||t.kind==='second').at(-1)?.b??0,
      actual.findLast(x=>x.minutes>0)?.at??0)}
}
export type Allocation=ReturnType<typeof initial>
export function allocate(p:Config,g:Grid,s:Span,state:Allocation,tasks?:Task[]){
  let a=s.a
  function take(kind:Task['kind'],m:number){
    if(m<=0)return
    const b=a+m
    tasks?.push({a,b,kind,id:kind+a,pay:0,paidAt:b,route:0})
    a=b
    if(kind!=='spare')state.finish=b
  }
  const available=floorBlock(length(s)-p.rest,p)
  const other=Math.min(p.second-state.other,available,floorBlock(g.due-a,p))
  state.other+=other
  take('second',other)
  const main=Math.min(p.need-state.main,available-other)
  state.main+=main
  take('study',main)
  state.buffer+=available-other-main
  take('spare',available-other-main)
}
export function schedule(p:Config,g=calendar(p)){
  const tasks=[...p.fixed],state=initial(p)
  const chosen=new Set(p.shifts)
  const broken=p.shifts.filter(a=>!g.slots.some(s=>s.shift&&s.a===a))
  if(broken.length)throw Error('CA_BẬN · Có ca ngoài giờ rảnh. Mở lịch và bỏ ca vướng trước.')
  // A possible shift does not break a study session until it is selected.
  let open:number|undefined
  for(const [i,s] of g.slots.entries()){
    open??=s.a
    if(s.shift && chosen.has(s.a)){
      allocate(p,g,{a:open,b:s.a},state,tasks)
      const b=s.a+cost(p)
      tasks.push(work(p,{a:s.a,b}))
      open=b
    }
    if(g.slots[i+1]?.a!==s.b){
      allocate(p,g,{a:open,b:s.b},state,tasks)
      open=undefined
    }
  }
  tasks.sort((a,b)=>a.a-b.a)
  const jobs=tasks.filter(t=>t.kind==='work')
  const earned=jobs.reduce((n,t)=>n+t.pay,0)
  const adjusted=corrections(p)
  const corrected=adjusted.reduce((n,x)=>n+x.cash,0)
  const income=jobs.reduce((n,t)=>n+(t.paidAt<=g.end?t.pay:0),corrected)
  const missing=p.need+p.second-state.main-state.other
  const slack=state.buffer-missing
  const valid=!missing && state.buffer>=p.reserve && income>=p.minimum
  const counts=g.weeks.slice(0,-1).map((w,i)=>jobs.filter(t=>t.a>=w&&t.a<g.weeks[i+1]).length)
  return {...state,...g,valid,missing,slack,capacity:state.main+state.other+state.buffer,
    income,earned,jobs,tasks,counts,p,adjusted,corrected}
}
export type Plan=ReturnType<typeof schedule>
function workSegment(job:Task,time:number){
  const start=job.a+job.route,end=job.b-job.route
  if(time<start)return {kind:'outbound',a:job.a,b:start} as const
  if(time>=end)return {kind:'return',a:end,b:job.b} as const
  return {kind:'work',a:start,b:end} as const
}
export function atTime(plan:Plan,time:number){
  let paid=0,done=0
  for(const v of plan.adjusted){
    if(v.at<=time){paid+=v.cash;done+=v.minutes}
  }
  for(const t of plan.tasks){
    if(t.paidAt<=time)paid+=t.pay
    if(t.kind==='study')done+=Math.max(0,Math.min(t.b,time)-t.a)
  }
  const current=plan.tasks.find(t=>t.a<=time&&t.b>time)
  const event=plan.p.events.find(e=>e.observedAt<=time&&e.effectiveAt<=time&&time<e.end)
  const segment=current?.kind==='work'?workSegment(current,time):undefined
  return {paid,done,current,event,segment}
}
export function freeze(plan:Plan,at:number){
  if(at<plan.p.cut||at>plan.end)throw Error('Chọn mốc sau phần đã khóa hoặc tách từ nhánh gốc.')
  const fixed=plan.tasks.filter(t=>t.a<at).map(t=>{
    if(t.kind!=='spare' || t.b<=at)return t
    return {...t,b:at,paidAt:at}
  })
  return {...plan.p,cut:at,fixed,shifts:plan.p.shifts.filter(a=>a>=at),locks:plan.p.locks.filter(a=>a>=at)}
}
export function firstDifference(a:Plan,b:Plan){
  const points=[a,b].flatMap(r=>[...r.tasks.flatMap(t=>t.kind==='work'?[t.a,t.a+t.route,t.b-t.route,t.b,t.paidAt]:[t.a,t.b]),
    ...r.adjusted.map(t=>t.at),...r.p.events.map(e=>Math.max(e.effectiveAt,e.observedAt))])
  return [...new Set(points)].sort((x,y)=>x-y)
    .find(time=>{
      const x=atTime(a,time),y=atTime(b,time)
      return x.current?.kind!==y.current?.kind||x.segment?.kind!==y.segment?.kind||
        x.event?.eventId!==y.event?.eventId||x.paid!==y.paid||x.done!==y.done
    })
}
export function applyEvent(plan:Plan,event:Config['events'][number]){
  if(plan.p.events.some(e=>e.eventId===event.eventId))return plan.p
  const p=freeze(plan,Math.max(plan.p.cut,event.observedAt))
  const loss={a:event.effectiveAt,b:event.end}
  p.fixed=p.fixed.map((t):Task=>{
    if(t.kind==='lost'||!overlap(t,loss)||loss.a===loss.b)return t
    if(t.kind==='work')return {...t,kind:'lost',pay:0}
    return t
  }).flatMap((t):Task[]=>{
    if(!['study','second','spare'].includes(t.kind)||!overlap(t,loss)||loss.a===loss.b)return [t]
    const parts=subtract([t],[loss]).map(s=>({...t,...s,b:s.a+floorBlock(length(s),p),id:t.kind+s.a}))
      .filter(s=>s.a<s.b)
    const missed=subtract([t],parts).map((s):Task=>({...t,...s,kind:'lost',id:'lost'+s.a}))
    return [...parts,...missed]
  }).sort((x,y)=>x.a-y.a)
  p.events=[...p.events,event].sort((x,y)=>x.observedAt-y.observedAt||x.eventId.localeCompare(y.eventId))
  const g=calendar(p)
  p.shifts=p.shifts.filter(a=>g.slots.some(s=>s.shift&&s.a===a))
  if(p.locks.some(a=>!p.shifts.includes(a)))throw Error('KHÓA · Biến cố trùng ca đã khóa. Mở khóa ca đó để thử.')
  return p
}
