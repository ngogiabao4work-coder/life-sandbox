import {saturday} from '../domain/sample.ts'
import {model,type Shock} from '../domain/state.ts'
import {applyEvent,schedule,type Plan} from './schedule.ts'
import {solve} from './solver.ts'
import {annualProjection,type Budget} from './cashflow.ts'

export function random(seed:number,i:number,e:Shock){
  const key=[model,seed,i,e.eventId,e.scope,e.effectiveAt].join('|')
  let hash=2166136261
  for(let k=0;k<key.length;k++)hash=Math.imul(hash^key.charCodeAt(k),16777619)
  hash=Math.imul(hash^(hash>>>16),0x7feb352d)
  hash=Math.imul(hash^(hash>>>15),0x846ca68b)
  return ((hash^(hash>>>16))>>>0)/4294967296
}
export function wilson(k:number,n:number){
  const p=k/n,z=1.95996398454,d=1+z*z/n
  const c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
  return [Math.max(0,c-h),Math.min(1,c+h)]
}
export type Experiment={plans:Plan[],prob:number,seed:number,count:number,repair:boolean,event:Shock,budgets?:Budget[],horizon?:number,variation?:number}
function incomeFactors(params:Experiment,i:number){
  const {event,seed,horizon=0,variation=0}=params
  return Array.from({length:horizon},(_,year)=>{
    const draw=random(seed,i,{...event,eventId:'salary-'+year,scope:'all'})
    return (2*draw-1)*variation
  })
}
function increment(entry:{months:number,salary:number},factor:number){
  return entry.months*Math.round(entry.salary*factor)
}
export function trace(params:Experiment,plan:Plan,j:number,i:number){
  const years=annualProjection(plan,params.budgets![j],params.horizon!)
  let change=0
  return incomeFactors(params,i).map((factor,k)=>{
    change+=increment(years[k],factor)
    return {factor,balance:years[k].balance+change}
  })
}
export function trial(r:Plan,e=saturday(r.p),repair=false){
  if(e.scope==='work'&&!r.jobs.some(t=>t.a<=e.effectiveAt&&e.effectiveAt<t.b))return r
  const p=applyEvent(r,e)
  return repair?solve(p).options[0]??schedule(p):schedule(p)
}
export function summary(values:number[]){
  const sorted=values.toSorted((a,b)=>a-b)
  const q=(p:number)=>sorted[Math.floor((values.length-1)*p)]
  const mean=values.reduce((n,v)=>n+v,0)/values.length
  const se=Math.sqrt(values.reduce((n,v)=>n+(v-mean)**2,0)/(values.length*(values.length-1)))
  return {p10:q(.1),median:q(.5),p90:q(.9),min:q(0),max:q(1),mean,interval:[mean-1.96*se,mean+1.96*se],
    win:values.filter(v=>v>0).length,tie:values.filter(v=>v===0).length,loss:values.filter(v=>v<0).length}
}
export function experiment(params:Experiment,notify?:(n:number)=>void){
  const {plans,prob,seed,count,repair,event,budgets,horizon,variation=0}=params
  if(![5,500,2000,10000,20000].includes(count)||!(prob>=0&&prob<=1)||!(variation>=0&&variation<=1)||
     !Number.isSafeInteger(seed)||seed<0||seed>2147483647)throw Error('Kiểm tra xác suất, seed nguyên và biên lương 0–100%.')
  if(horizon&&(horizon!==15||budgets?.length!==plans.length))throw Error('Thiếu giả định 15 năm.')
  if(plans.some(r=>event.observedAt<r.p.cut||event.effectiveAt>=r.end||event.observedAt<r.start)){
    throw Error('Chọn các nhánh cùng kỳ trước lúc biết tin. Có nhánh đã khóa qua mốc đó.')
  }
  const shock=plans.map(r=>trial(r,event,repair))
  const annual=horizon&&budgets?[plans,shock].map(group=>group.map((r,j)=>annualProjection(r,budgets[j],horizon))):null
  const outcomes:number[]=[]
  const money=plans.map(()=>[] as number[])
  const ok=plans.map(()=>[] as number[])
  const spare=plans.map(()=>[] as number[])
  const counts=plans.map(()=>({done:0,safe:0,paid:0,valid:0}))
  for(let i=0;i<count;i++){
    const hit=count===5?i===4:random(seed,i,event)<prob
    outcomes.push(Number(hit))
    const set=hit?shock:plans
    const factors=annual?incomeFactors(params,i):[]
    set.forEach((r,j)=>{
      const c=counts[j]
      c.done+=Number(!r.missing)
      c.safe+=Number(!r.missing&&r.buffer>=r.p.reserve)
      c.paid+=Number(r.income>=r.p.minimum)
      c.valid+=Number(r.valid)
      ok[j].push(Number(r.valid))
      spare[j].push(r.slack)
      const cost=r.p.events.reduce((s,e)=>s+e.cost,0)
      let total=r.income-cost
      if(annual){
        const years=annual[Number(hit)][j]
        total=years.at(-1)!.balance
        for(let k=0;k<years.length;k++)total+=increment(years[k],factors[k])
      }
      money[j].push(total)
    })
    if(i%250===0)notify?.(i)
  }
  const rows=counts.map((c,j)=>{
    const cash=summary(money[j]),hours=summary(spare[j])
    return {...c,range:wilson(c.valid,count),cash,spare:hours,
      worst:spare[j].indexOf(hours.min),middle:money[j].indexOf(cash.median),poorest:money[j].indexOf(cash.min)}
  })
  const pairs=money.flatMap((list,j)=>money.slice(0,j).map((base,k)=>({
    j,k,cash:summary(list.map((v,i)=>v-base[i])),success:summary(ok[j].map((v,i)=>v-ok[k][i]))
  })))
  return {outcomes,rows,pairs,shock}
}
