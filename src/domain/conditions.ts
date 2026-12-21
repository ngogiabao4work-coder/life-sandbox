import {z} from 'zod'
import type {Bio} from './biography.ts'

const cash=z.int().min(0).max(1_000_000)
export const terms=z.object({
  income:cash.optional(), costs:cash.optional(), fee:cash.optional(), deposit:cash.optional(),
  refund:z.int().min(1).max(1200).optional(), commute:z.int().min(0).max(240).optional(),
  trips:z.int().min(0).max(14).optional(), meetings:z.int().min(0).max(30).optional(),
  away:z.boolean().optional(), start:z.int().min(1).max(1200).optional(),
  end:z.int().min(1).max(1200).optional(), fixed:z.boolean().optional(),
  priority:z.int().min(0).max(3).optional(), practice:z.int().min(0).max(2400).optional()
}).refine(t=>(t.end??1200)>=(t.start??1)&&(!t.refund||!!t.deposit&&t.refund>=(t.start??1)),
  'Kiểm tra tháng kết thúc, tiền cọc và tháng hoàn cọc.')
export type Terms=z.infer<typeof terms>

export function schedule(c:Terms,month:number){
  const start=c.start??1
  const active=month>=start&&month<=(c.end??1200)
  const upfront=month===start?(c.fee??0)+(c.deposit??0):0
  const returned=month===c.refund?c.deposit??0:0
  return {active,upfront,returned}
}

export function recipient(p:Bio,side:number){
  const name=p.alternatives[side]
  if(/gia đình|bố|mẹ/iu.test(name))return 0
  if(/tình yêu|người yêu/iu.test(name)&&p.partner)return 3
  return 1
}
export function equivalent(p:Bio,horizon=1200){
  const signature=(i:number,month:number)=>{
    const c=p.options?.[i]??{}
    const {active,upfront,returned}=schedule(c,month)
    const t=active?c:{}
    return [t.income,t.costs??p.bills,upfront,returned,(t.commute??0)*(t.trips??10),
      t.meetings??0,!!t.away,!!t.fixed,t.priority??p.priority,t.practice]
  }
  if(p.routes[0]!==p.routes[1]||p.routes[0]===5&&recipient(p,0)!==recipient(p,1))return false
  // Values are constant between changes, apart from one-off payments.
  const dates=new Set([1])
  for(const c of p.options??[]){
    for(const month of [c.start??1,c.end,c.refund]){
      if(month){dates.add(month);dates.add(month+1)}
    }
  }
  return [...dates].every(month=>month>horizon||JSON.stringify(signature(0,month))===JSON.stringify(signature(1,month)))
}

// Whole thousands. Cash needed before the first pay day is checked separately.
export function fixedBudget(opening:number,c:Terms,months:number){
  if(c.income===undefined||c.costs===undefined||c.end||c.refund||(c.start??1)!==1)return
  const paid=(c.fee??0)+(c.deposit??0)
  const initial=opening-paid
  const net=c.income-c.costs
  return {initial,net,final:initial+net*months}
}
export function crossover(a:NonNullable<ReturnType<typeof fixedBudget>>,b:typeof a,costB:number,months:number){
  const lag=a.initial-b.initial
  const gain=b.net-a.net
  const equal=lag===0?0:gain&&lag/gain>0&&Number.isInteger(lag/gain)?lag/gain:null
  const ahead=lag<0?0:gain>0?Math.floor(lag/gain)+1:null
  const needed=Math.max(0,costB+a.net+Math.ceil(lag/months))
  return {equal,ahead,needed}
}
