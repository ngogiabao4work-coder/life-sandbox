import test from 'node:test'
import assert from 'node:assert/strict'
import {example,saturday} from '../src/domain/sample.ts'
import {config} from '../src/domain/state.ts'
import {schedule,calendar,applyEvent,freeze,atTime} from '../src/engine/schedule.ts'
import {solve,impossible} from '../src/engine/solver.ts'
import {verify} from '../src/engine/verifier.ts'
import {latestRepair} from '../src/engine/deadlines.ts'
import {instant,splitDays,merge,stamp,local} from '../src/domain/calendar.ts'
import {experiment,trial,random,wilson,trace} from '../src/engine/monteCarlo.ts'
import {breakEven,project,ledger,preset,inverseBudget,liquidity} from '../src/engine/cashflow.ts'
const p=example(),g=calendar(p)
const shifts=g.slots.filter(s=>s.shift).map(s=>s.a)
const a=schedule({...p,shifts:shifts.filter((_,i)=>i%3!==2)})
const b=schedule({...p,shifts})
const c=solve(p).options[0],d=trial(c),e=trial(c,saturday(p),true)
test('T01 65536 + 4096 dãy độc lập, A/B/C, 19 ca và xung đột',()=>{
  for(const loss of [false,true]){
    let count=0,best=0
    for(let i=0;i<4**(loss?6:8);i++){
      const s=i.toString(4).split('').reduce((n,d)=>n+Number(d),loss?4:0)
      if(s>=16&&128-3*s-(loss?4:0)>=68){count++;best=Math.max(best,s)}
    }
    assert.deepEqual([count,best],loss?[672,18]:[8773,20])
  }
  assert.deepEqual([a,b,c,d,e].map(v=>[v.income/1000,v.slack/60,v.capacity/60,v.valid,verify(v)]),
    [[2400,20,80,true,true],[3600,-4,56,false,true],[3000,8,68,true,true],[3000,4,64,false,true],[2700,10,70,true,true]])
  assert.deepEqual(c.tasks.slice(0,5).map(t=>t.kind),['work','work','study','study','study'])
  assert.deepEqual(c.p.shifts.slice(0,8),a.p.shifts.slice(0,8))
  assert.deepEqual(c.counts,[2,2,2,2,3,3,3,3])
  assert.equal(stamp(c.finish,p.zone),'CN 18/04 · 10:00')
  assert.equal(stamp(e.finish,p.zone),'T7 17/04 · 12:00')
  assert.equal(schedule({...d.p,shifts:d.p.shifts.slice(1)}).buffer,420)
  const no=solve({...d.p,minimum:3000000})
  assert.deepEqual([no.status,no.minCount,no.maxCount,no.extra],[impossible,20,18,240])
  assert.deepEqual(no.alternatives.map(r=>[r.p.minimum,r.p.reserve]),[[2700000,480],[3000000,240]])
  assert.equal(verify({...a,income:-a.income}),false)
  const mutated=structuredClone(c)
  mutated.tasks.at(-1)!.b++
  assert.equal(verify(mutated),false)
})
const small={...example(true),weeks:1,due:7,need:60}
const free=(start:number,end:number)=>({day:6,start,end,shift:false})
test('T02/T03 tách khe, đúng hạn, hai mục tiêu',()=>{
  assert.equal(schedule({...small,free:[free(30,60),free(80,110)]}).capacity,0)
  const ok=schedule({...small,free:[free(1380,1440)]})
  assert.equal(ok.finish,ok.end)
  assert.equal(ok.valid,true)
  const conflict={...small,free:[free(600,960)],need:240,second:240}
  assert.equal(schedule(conflict).missing,120)
  assert.equal(solve(conflict).status,impossible)
})
test('T04 khoảng nửa mở và múi giờ',()=>{
  const a=instant(p.date,p.zone,1410),b=a+60
  assert.deepEqual(splitDays({a,b},p.zone).map(x=>x.b-x.a),[30,30])
  assert.deepEqual(merge([{a,b:a+30},{a:a+20,b:a+40},{a:a+40,b}]),[{a,b}])
  assert.equal(local(a,'America/New_York').epochMilliseconds,a*60000)
  for(const [date,hours] of [['2027-03-14',23],['2027-11-07',25]] as const){
    for(const zone of ['America/New_York','Asia/Ho_Chi_Minh','America/New_York']){
      assert.equal(instant(date,zone,1440)-instant(date,zone),60*(zone.startsWith('Asia')?24:hours))
    }
  }
})
test('T05 thay tiền công',()=>{
  const r=solve({...p,pay:120000}).options[0]
  assert.equal(r.income,2400000)
  const x=solve(trial(r).p)
  assert.deepEqual([x.status,x.maxIncome],[impossible,2160000])
})
test('T17 mốc cứu cuối, ngay sau mốc và đối chứng quét mọi đầu buổi',()=>{
  for(const [plan,expected] of [[b,'T6 16/04 · 18:00'],[d,'T4 21/04 · 18:00']] as const){
    const {at,until}=latestRepair(plan)
    assert.equal(stamp(at!,p.zone),expected)
    assert.equal(solve(freeze(plan,until!)).status,impossible)
    const feasible=plan.tasks.filter(t=>t.a>=plan.p.cut&&solve(freeze(plan,t.a)).options.length)
    assert.equal(at,feasible.at(-1)?.a)
  }
})
test('T02 khe liền chỉ bị chia khi nhận ca, nghỉ một lần và kiểm chéo số tiền chậm',()=>{
  const q={...small,rest:10,route:0,duration:35,free:[{...free(300,335),shift:true},{...free(335,370),shift:true}]}
  assert.equal(schedule(q).capacity,60)
  assert.equal(solve(q).options[0].main,60)
  assert.equal(solve({...q,need:0,minimum:1,pay:10,delay:3}).maxCount,2)
  assert.equal(solve({...q,need:0,minimum:1,pay:10,delay:3}).uncollected,true)
  const s={...q,free:q.free.concat({...free(380,450),shift:false}),pay:1,minimum:2}
  assert.equal(solve(s).options[0].jobs.length,2)
})
test('Bài chuyển giao · 57 giờ, 120 nghìn, mất Chủ nhật tuần 4',()=>{
  const start=instant(p.date,p.zone,(3*7+6)*1440+480)
  const x=solve({...p,pay:120000,need:3420}).options[0]
  assert.equal(x.jobs.length,21)
  const y=trial(x,{...saturday(p),effectiveAt:start,end:start+180,observedAt:x.weeks[3]},true)
  assert.deepEqual([y.jobs.length,y.income,y.buffer],[20,2400000,480])
})
test('T06 tối thiểu ca, xét tất cả lần chi, cả khoản đến hạn trước khi có thu',()=>{
  const base={...preset(''),months:2,rent:1100000}
  const get=(plan=a,b=base)=>solve(plan.p,250000,undefined,liquidity(plan,b)).fewest
  const plan=get()!
  assert.equal(plan.jobs.length,16)
  assert.ok(project(plan,base).low>=0)
  assert.equal(get(a,{...base,deposit:1}),undefined)
  const urgent={...a.p,minimum:0,need:0,reserve:0,delay:0}
  const first=urgent.cut+1260
  for(const minutes of [-1,0,1]){
    const e={...saturday(p),effectiveAt:first+minutes,end:first+minutes,observedAt:urgent.cut,cost:1}
    const result=get(schedule({...urgent,events:[e]}),{...base,rent:0})
    assert.equal(result?.jobs.length,minutes<0?undefined:1)
  }
  assert.equal(get(schedule(urgent),{...base,rent:0})?.jobs.length,0)
})
test('T07/T08 giải ngược lương và tiền thuê đến từng đồng',()=>{
  const r=schedule(example(true))
  for(const kind of ['house','school']){
    const ref=preset(kind),alt=preset(kind,true)
    const {requiredPay,maxRent,extraCash}=inverseBudget(r,r,alt,ref)
    const target=project(r,ref).balance
    assert.ok(project(r,{...alt,after:requiredPay!}).balance>=target)
    if(requiredPay)assert.ok(project(r,{...alt,after:requiredPay-1}).balance<target)
    assert.ok(project(r,{...alt,rent:maxRent}).balance>=target)
    assert.ok(project(r,{...alt,rent:maxRent+1}).balance<target)
    assert.equal(project(r,{...alt,start:extraCash}).low,0)
  }
})
test('T06–08 sổ quỹ và đảo chiều',()=>{
  const z=ledger(1000000,[{at:5,value:500000,label:'nhận'},{at:2,value:-1200000,label:'chi'}])
  assert.deepEqual([z.balance,z.low,z.first],[300000,-200000,2])
  const r=schedule(example(true))
  for(const kind of ['house','school']){
    const base=project(r,preset(kind)),changed=preset(kind,true)
    const delta=breakEven(base.totals,project(r,changed).totals)
    if(kind==='house'){
      assert.deepEqual([delta.month,delta.positive],[12,13])
      assert.equal(project(r,{...changed,deposit:2e6,refund:3}).totals[2],project(r,changed).totals[2])
    }else{
      assert.deepEqual([delta.delta[5],delta.month],[-30000000,21])
      assert.equal(breakEven(base.totals,project(r,{...changed,after:4000000}).totals).month,0)
    }
  }
})
const params={plans:[a,c,c],seed:17,count:5,repair:false,event:saturday(p),prob:.2}
test('T09 15 năm theo sổ, có thu trễ, cùng sốc và đảo nhánh',()=>{
  const budgets=[preset('school'),preset('school',true)]
  const group={...params,count:500,plans:[a,c],budgets,horizon:15,variation:.2,event:{...params.event,cost:125000,delay:9}}
  const result=experiment(group)
  const flipped=experiment({...group,plans:[c,a],budgets:budgets.toReversed()})
  assert.deepEqual(result.rows[0],flipped.rows[1])
  assert.equal(result.pairs[0].cash.mean,-flipped.pairs[0].cash.mean)
  for(const j of [0,1]){
    const x=result.rows[j],i=x.poorest
    const plan=result.outcomes[i]?result.shock[j]:group.plans[j]
    const path=trace(group,plan,j,i)
    assert.equal(path.at(-1)!.balance,x.cash.min)
    assert.ok(path.every(y=>Math.abs(y.factor)<=.2))
    const fixed=trace({...group,variation:0},plan,j,i)
    const ledger=project(plan,{...budgets[j],months:180})
    fixed.forEach((y,k)=>assert.equal(y.balance,ledger.totals[12*k+11]))
  }
})
test('T09–10 năm tình huống, ghép cặp và biên xác suất',()=>{
  const z=experiment(params)
  assert.equal(z.rows[1].done,5)
  assert.equal(z.rows[1].safe,4)
  assert.equal(z.pairs.at(-1)!.cash.tie,5)
  assert.equal(experiment({...params,repair:true}).rows[1].valid,5)
  for(const prob of [0,1,.2]){
    const x=experiment({...params,prob,count:500})
    const y=experiment({...params,prob,count:500,plans:[c,a]})
    assert.deepEqual(x.outcomes,y.outcomes)
    assert.deepEqual(x.rows[1],y.rows[0])
    if(prob!==.2)assert.equal(x.rows[1].safe,500*(1-prob))
  }
  assert.ok(wilson(80,100)[0]>.71&&wilson(80,100)[1]<.87)
  for(const seed of [17,73,2027]){
    const hits=Array.from({length:10000},(_,i)=>random(seed,i,params.event)<.8).filter(Boolean).length
    console.log({seed,hits})
    assert.ok(Math.abs(hits-8000)<=160)
  }
})
test('T11/T16/T17 tua, thứ tự, khóa và thông báo muộn',()=>{
  assert.deepEqual(schedule({...c.p,free:p.free.toReversed()}).tasks,c.tasks)
  assert.equal(atTime(c,c.jobs[0].b-1).paid,0)
  assert.equal(atTime(c,c.jobs[0].b).paid,150000)
  assert.deepEqual(atTime(c,p.cut+10800),atTime(d,p.cut+10800))
  const late=applyEvent(c,{...saturday(p),observedAt:c.end-1})
  assert.equal(solve(late).status,impossible)
  assert.deepEqual(freeze(c,c.weeks[2]).fixed,d.p.fixed)
  assert.deepEqual(schedule(c.p),c)
  assert.throws(()=>config.parse({...p,pay:-1}))
  assert.throws(()=>config.parse({...p,weeks:Infinity}))
})
test('1000 lịch nhỏ theo seed 511, đối chứng tập con, khóa, đi lại và hai hạn',()=>{
  let state=511
  const rand=(n:number)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
  for(let i=0;i<1000;i++){
    const block=[1,15,30,60][rand(4)],route=rand(10),pay=rand(6)*1000
    const windows=Array.from({length:5},(_,day)=>({day,start:300,end:359+rand(105),shift:true}))
    const q={...small,free:windows.toReversed(),duration:60,included:false,route,pay,minimum:rand(9)*1000,
      need:rand(Math.ceil(221/block))*block,second:rand(Math.ceil(95/block))*block,due:1+rand(5),
      reserve:rand(120),block,delay:rand(6)}
    if(i%3===0&&windows[0].end>=360+2*route)q.shifts=q.locks=[q.cut+300]
    let best=-1,finish=Infinity
    for(let mask=0;mask<32;mask++){
      let money=0,study=0,second=0,buffer=0,last=0,valid=true
      for(const {day,end} of windows){
        const t=q.cut+day*1440+300
        if(mask&(1<<day)){
          if(end<360+2*route)valid=false
          if(day+q.delay<7)money+=pay
        }else if(q.locks.includes(t))valid=false
        {
          for(let m=((mask&(1<<day))?360+2*route:300)+block;m<=end;m+=block){
            if(day<q.due&&second<q.second)second+=block
            else if(study<q.need)study+=block
            else {buffer+=block;continue}
            last=t+m-300
          }
        }
      }
      if(valid&&study===q.need&&second===q.second&&buffer>=q.reserve&&money>=q.minimum&&money>=best){
        if(money>best)finish=Infinity
        best=money;finish=Math.min(finish,last)
      }
    }
    const r=solve(q)
    assert.equal(r.options[0]?.income??-1,best,'case '+i)
    if(best>=0){
      assert.ok(verify(r.options[0]))
      assert.equal(r.options[0].finish,finish,'finish '+i)
    }
    if(i%10===0){
      assert.ok((solve({...q,reserve:q.reserve+1}).options[0]?.income??-1)<=best)
      assert.ok((solve({...q,extra:[{a:q.cut+900,b:q.cut+980}]}).options[0]?.income??-1)>=best)
    }
  }
})
