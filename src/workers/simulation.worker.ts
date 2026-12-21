import {latestRepair} from '../engine/deadlines.ts'
import {solve} from '../engine/solver.ts'
import {experiment} from '../engine/monteCarlo.ts'
import {project,liquidity} from '../engine/cashflow.ts'
import type {Budget} from '../engine/cashflow.ts'
import type {Plan} from '../engine/schedule.ts'
function cashPlan(r:Plan,budget:Budget,limit:number,progress:(n:number)=>void){
  const requirements=liquidity(r,budget)
  const out=solve(r.p,limit,progress,requirements)
  if(out.fewest&&project(out.fewest,budget).low<0)throw Error('Lịch và sổ thu chi lệch nhau.')
  return {limited:out.limited,plan:out.fewest}
}
self.onmessage=({data})=>{
  const {id,mode,input,limit}=data
  function progress(value:number){self.postMessage({id,value})}
  try{
    const result=mode==='cash'?cashPlan(input,data.budget,limit,progress):
      mode==='latest'?latestRepair(input):mode==='solve'?solve(input,limit,progress):experiment(input,i=>progress(i/input.count))
    self.postMessage({id,result})
  }catch(e){self.postMessage({id,error:String(e)})}
}
