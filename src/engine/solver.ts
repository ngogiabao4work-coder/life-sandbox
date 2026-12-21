import {cost,allocate,calendar,initial,payTime,schedule,type Allocation,type Plan} from './schedule.ts'
import {corrections,type Config} from '../domain/state.ts'
import {verify} from './verifier.ts'

type Path=Allocation & {income:number,shifts:number[],edits:number,weekCount:number,penalty:number,open?:number}
export const optimal='Đã chứng minh tối ưu'
export const impossible='Đã chứng minh vô nghiệm'
export function solve(p:Config,limit=250000,progress?:(v:number)=>void,cashBounds?:{at:number,amount:number}[]){
  const g=calendar(p)
  const requirements=cashBounds??[]
  const payments=g.slots.filter(s=>s.shift).map(s=>payTime(p,s.a+cost(p)))
  let dueIndex=0,required=0,bound=0
  function advance(before:number){
    while(dueIndex<requirements.length&&requirements[dueIndex].at<before){
      required=Math.max(required,requirements[dueIndex++].amount)
    }
  }
  advance(payments[0]??Infinity)
  const fixed=p.fixed.filter(t=>t.kind==='work'&&t.paidAt<=g.end).reduce((n,t)=>n+t.pay,0)+corrections(p).reduce((n,x)=>n+x.cash,0)
  let paths:Path[]=[{...initial(p),income:fixed,edits:0,shifts:[],weekCount:0,penalty:0}]
  if(required)paths=[]
  let steps=0,limited=false
  for(const [i,s] of g.slots.entries()){
    const next=new Map<string,Path>()
    const newWeek=i===0||g.slots[i-1].week!==s.week
    const paid=payTime(p,s.a+cost(p))<=g.end?p.pay:0
    if(s.shift)advance(payments[++bound]??Infinity)
    function retain(x:Path){
      if(x.shifts.length*p.pay<required)return
      if(g.slots[i+1]?.a!==s.b){
        allocate(p,g,{a:x.open??s.a,b:s.b},x)
        x.open=undefined
      }
      const key=[x.main,x.other,x.buffer,x.income,x.weekCount,x.shifts.length,x.open].join('/')
      const last=next.get(key)
      // Before completion, identical progress implies identical future completion
      // times. A past partial finish must not displace the stable shift order.
      const complete=x.main===p.need&&x.other===p.second
      if(!last || (complete && x.finish<last.finish) ||
        ((!complete || x.finish===last.finish) && (x.penalty<last.penalty ||
          (x.penalty===last.penalty && x.edits<last.edits)))) next.set(key,x)
    }
    for(const old of paths){
      const base=newWeek?{...old,weekCount:0}:old
      // Prefer fewer shifts in earlier weeks, then earlier evenings within a week.
      if(s.shift){
        const chosen={...base,income:base.income+paid,shifts:[...base.shifts,s.a],
          weekCount:base.weekCount+1,edits:base.edits+Number(!p.shifts.includes(s.a)),
          penalty:base.penalty+(2*base.weekCount+1)*1e7+(p.weeks-s.week)*1000+i}
        allocate(p,g,{a:base.open??s.a,b:s.a},chosen)
        chosen.open=s.a+cost(p)
        retain(chosen)
      }
      if(!s.shift||!p.locks.includes(s.a)){
        const x={...base,edits:base.edits+Number(s.shift&&p.shifts.includes(s.a))}
        x.open??=s.a
        retain(x)
      }
    }
    paths=[...next.values()]
    steps+=paths.length
    if(steps>limit||paths.length>20000){
      limited=true
      paths=paths.sort((x,y)=>Math.min(y.income,p.minimum)-Math.min(x.income,p.minimum)||y.main-x.main).slice(0,120)
    }
    progress?.((i+1)/g.slots.length)
  }
  const timeOK=paths.filter(x=>x.main===p.need&&x.other===p.second)
  const safe=timeOK.filter(x=>x.buffer>=p.reserve)
  const valid=safe.filter(x=>x.income>=p.minimum)
  const byPay=(x:Path,y:Path)=>y.income-x.income||x.finish-y.finish||y.buffer-x.buffer||x.penalty-y.penalty
  const max=safe.sort(byPay)[0]
  const maxCount=safe.reduce((n,x)=>Math.max(n,x.shifts.length),0)
  const richest=valid.sort(byPay)[0]
  const most=valid.toSorted((x,y)=>y.buffer-x.buffer||byPay(x,y))[0]
  const pareto=valid.filter(x=>!valid.some(y=>y.income>=x.income&&y.buffer>=x.buffer&&y.finish<=x.finish&&
    (y.income>x.income||y.buffer>x.buffer||y.finish<x.finish)))
  const utility=(x:Path)=>p.weight*x.income/Math.max(1,richest.income)+(100-p.weight)*x.buffer/Math.max(1,most.buffer)
  const middle=pareto.toSorted((x,y)=>utility(y)-utility(x)||x.edits-y.edits||byPay(x,y))[0]
  const candidates=[...new Set([richest,middle,most].filter(Boolean))].filter(x=>pareto.includes(x))
    .filter((x,i,list)=>list.findIndex(y=>y.income===x.income&&y.buffer===x.buffer&&y.finish===x.finish)===i)
  function witness(x:Path,change:Partial<Config>={}):Plan{
    const r=schedule({...p,...change,shifts:x.shifts},g)
    if(!verify(r)||!r.valid)throw Error('LỊCH · Không qua phát lại độc lập. Kiểm tra phần đã khóa.')
    return r
  }
  const alternatives:Plan[]=[]
  const relaxed=timeOK.filter(x=>x.income>=p.minimum).sort((x,y)=>y.buffer-x.buffer||byPay(x,y))[0]
  if(!richest&&max)alternatives.push(witness(max,{minimum:max.income}))
  if(!richest&&relaxed)alternatives.push(witness(relaxed,{reserve:relaxed.buffer}))
  const minCount=p.minimum<=fixed?0:p.pay?Math.ceil((p.minimum-fixed)/p.pay):Infinity
  const past=p.fixed.filter(t=>t.kind==='work').length
  const closest=valid.toSorted((a,b)=>a.edits-b.edits||byPay(a,b))[0]
  const fewest=cashBounds?valid.toSorted((a,b)=>a.shifts.length-b.shifts.length||byPay(a,b))[0]:undefined
  const between=paths.filter(x=>x.shifts.length===maxCount+1&&x.main===p.need&&x.other===p.second)
    .sort((x,y)=>y.buffer-x.buffer||byPay(x,y))[0]
  return {status:limited?(richest?'Đã tìm thấy lịch hợp lệ':'Chưa kết luận trong giới hạn tính'):richest?optimal:impossible,
    options:candidates.map(x=>witness(x)),alternatives,steps,limited,fewest:fewest?witness(fewest):undefined,
    minCount:minCount+past,maxCount:max?maxCount+past:null,
    uncollected:!!max&&max.income<p.minimum&&maxCount>=minCount,closest:closest?.edits,near:between?{count:between.shifts.length+past,buffer:between.buffer}:null,
    maxIncome:max?.income??0,extra:relaxed?p.reserve-relaxed.buffer:null}
}
