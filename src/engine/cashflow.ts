import {z} from 'zod'
import {local} from '../domain/calendar.ts'
import type {Plan} from './schedule.ts'

const amount=z.number().int().min(0).max(100000000000)
export const budget=z.strictObject({
  start:amount,months:z.number().int().min(1).max(240),rent:amount,salary:amount,
  expense:amount,tuition:amount,study:amount.max(240),lag:amount.max(240),
  after:amount,move:amount,deposit:amount,refund:amount.max(240),travel:amount.max(1440)
})
export type Budget=z.infer<typeof budget>
export function preset(kind:string,active=false):Budget{
  const school=kind==='school',house=kind==='house'
  return {start:0,months:36,rent:house?(active?1500000:2000000):0,salary:school?4000000:0,
    expense:0,tuition:school&&active?6000000:0,study:school&&active?6:0,lag:0,
    after:school&&active?6000000:school?4000000:0,move:house&&active?6000000:0,
    deposit:0,refund:0,travel:house?(active?20:50):0}
}
export type Entry={at:number,value:number,label:string}
export function ledger(start:number,entries:Entry[]){
  let balance=start,low=start,first:number|undefined
  const rows=entries.toSorted((x,y)=>x.at-y.at||y.value-x.value||x.label.localeCompare(y.label)).map(e=>{
    balance+=e.value
    low=Math.min(low,balance)
    if(balance<0)first??=e.at
    return {...e,balance}
  })
  return {balance,first,low,rows}
}
export function project(r:Plan,b:Budget){
  const {start,p}=r
  const entries:Entry[]=[]
  function add(at:number,value:number,label:string){if(value)entries.push({at,value,label})}
  add(start,-b.tuition,'Học phí')
  add(start,-b.move,'Chuyển nhà')
  add(start,-b.deposit,'Đặt cọc')
  for(const t of r.jobs)add(t.paidAt,t.pay,'Ca làm')
  for(const x of r.adjusted)add(x.at,x.cash,'Đối chiếu cuối tuần')
  for(const e of p.events)add(e.effectiveAt,-e.cost,e.label)
  const anchor=local(start,p.zone).with({day:1})
  const ends=Array.from({length:b.months},(_,i)=>anchor.add({months:i+1}).epochMilliseconds/60000-1)
  ends.forEach((end,i)=>{
    if(i>=b.study+b.lag)add(end,b.study+b.lag?b.after:b.salary,'Lương')
    add(end,-b.rent,'Thuê nhà')
    add(end,-b.expense,'Chi thường kỳ')
    if(b.refund===i+1)add(end,b.deposit,'Hoàn cọc')
  })
  const data=ledger(b.start,entries.filter(e=>e.at<=ends.at(-1)!))
  let k=0,balance=b.start
  const totals=ends.map(t=>{
    while(k<data.rows.length&&data.rows[k].at<=t)balance=data.rows[k++].balance
    return balance
  })
  return {...data,ends,totals}
}
export function breakEven(base:number[],changed:number[]){
  const delta=changed.slice(0,base.length).map((v,i)=>v-base[i])
  return {delta,month:delta.findIndex(v=>v>=0)+1,positive:delta.findIndex(v=>v>0)+1}
}
export function inverseBudget(r:Plan,base:Plan,b:Budget,origin:Budget){
  const baseline=project(base,{...origin,months:b.months})
  const target=baseline.balance
  const current=project(r,b)
  const months=Math.max(0,b.months-b.study-b.lag)
  const deficit=target-current.balance
  const salary=b.study+b.lag?b.after:b.salary
  const requiredPay=months?Math.max(0,salary+Math.ceil(deficit/months)):null
  const maxRent=b.rent-Math.ceil(deficit/b.months)
  const extraCash=Math.max(0,-current.low)
  return {extraCash,requiredPay,maxRent,months,deficit}
}
// All new shifts have the same rate. Payments enter the ledger before
// expenses at the same minute, so each running low gives a prefix bound.
export function liquidity(r:Plan,b:Budget){
  const fixed={...r,jobs:r.jobs.filter(j=>j.a<r.p.cut)}
  const requirements:{at:number,amount:number}[]=[]
  let low=0
  for(const row of project(fixed,b).rows){
    if(row.balance>=low)continue
    low=row.balance
    requirements.push({at:row.at,amount:-low})
  }
  return requirements
}
export function annualProjection(r:Plan,b:Budget,horizon:number){
  const ledger=project(r,{...b,months:horizon*12})
  return Array.from({length:horizon},(_,i)=>{
    const months=Math.max(0,Math.min(12,12*(i+1)-b.study-b.lag))
    const salary=b.study+b.lag?b.after:b.salary
    return {balance:ledger.totals[12*i+11],months,salary}
  })
}
