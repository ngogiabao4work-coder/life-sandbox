import {atTime,type Plan} from '../engine/schedule.ts'

// Hold the selected clock minute while the character moves in real seconds.
export function advanceClock(at:number,seconds:number){
  return at+(seconds%60)/60
}
export function highlights(a:Plan,b:Plan,start:number){
  const times=new Set([420,1325])
  for(const plan of [a,b]){
    for(const task of plan.tasks){
      times.add(task.a-start)
      if(task.route){
        times.add(task.a-start+task.route)
        times.add(task.b-start-task.route)
      }
      times.add(task.b-start+1)
    }
  }
  if(times.size===2)times.add(900)
  return [...times].sort((x,y)=>x-y)
}

export function openingTime(a:Plan,b:Plan,start:number){
  const activity=(plan:Plan,t:number)=>{
    const now=atTime(plan,start+t)
    return now.segment?.kind??now.current?.kind??'rest'
  }
  const differs=(t:number)=>activity(a,t)!==activity(b,t)
  if(differs(600))return 600
  const points=highlights(a,b,start)
  return points.find(differs)??600
}
