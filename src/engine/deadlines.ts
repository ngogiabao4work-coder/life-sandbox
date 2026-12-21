import {applyEvent,freeze,schedule,type Plan} from './schedule.ts'
import {solve} from './solver.ts'
import type {Config} from '../domain/state.ts'

// Monotone with the plan held fixed until the next decision. Use activity
// boundaries: an already started work shift is irrevocable, spare expires.
export function latestRepair(r:Plan){
  const points=[...new Set([r.p.cut,...r.tasks.filter(t=>t.a>=r.p.cut).map(t=>t.a),r.end])].sort((a,b)=>a-b)
  let lo=-1,hi=points.length,limited=false
  while(hi-lo>1){
    const mid=Math.floor((lo+hi)/2)
    const result=solve(freeze(r,points[mid]),60000)
    if(result.limited){limited=true;break}
    if(result.options.length)lo=mid
    else hi=mid
  }
  return {at:points[lo]??null,limited,until:points[hi]??null}
}
export function missingSession(parent:Plan,p:Config){
  const event=p.events.find(e=>!parent.p.events.some(x=>x.eventId===e.eventId))
  if(!event)return
  const affected=parent.tasks.find(t=>t.a<event.end&&event.effectiveAt<t.b&&event.end>event.effectiveAt)
  const before=event.observedAt>event.effectiveAt?applyEvent(parent,{...event,observedAt:Math.max(parent.p.cut,event.effectiveAt)}):undefined
  return {event,affected,earlier:before?schedule(before):null}
}
