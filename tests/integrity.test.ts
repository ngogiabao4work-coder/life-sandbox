import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {elbow,stride} from '../src/scene/kinematics.ts'
import {movement} from '../src/scene/world.ts'
import {fresh,validate,lineage,fork} from '../src/engine/branches.ts'
import {schedule,freeze,atTime} from '../src/engine/schedule.ts'
import {solve} from '../src/engine/solver.ts'
import {verify} from '../src/engine/verifier.ts'
import {project,preset} from '../src/engine/cashflow.ts'
import {trial} from '../src/engine/monteCarlo.ts'
import {adapt,commit,review,result,backtest,coverage,parseLog,unique} from '../src/engine/feedback.ts'
import {ics} from '../src/adapters/export.ts'

const lib=fresh(),h=lib.profiles[0],c=schedule(h.list[2].p)
test('Thời gian hiện trên bảng và chuyển động khớp cả hai lượt đi lại',()=>{
  const {a,b,route}=c.jobs[0]
  assert.deepEqual(atTime(c,a).segment,{kind:'outbound',a,b:a+route})
  assert.deepEqual(atTime(c,a+route).segment,{kind:'work',a:a+route,b:b-route})
  assert.deepEqual(atTime(c,b-route).segment,{kind:'return',a:b-route,b})
  assert.equal(movement(c,a+route).working,true)
  assert.equal(movement(c,b-route).walking,true)
  assert.equal(movement(c,b).outdoor,false)
  const samePlace=schedule({...c.p,route:0})
  assert.equal(movement(samePlace,a).walking,false)
  assert.equal(movement(samePlace,a).working,true)
})
test('T11 IK, khóa chân, tua cùng thời điểm và tách trước khi biết',()=>{
  const a=new Vector3(0,1,0),b=new Vector3(0,-4,0)
  const {tip,joint}=elbow(a,b,new Vector3(0,1),.5,.5)
  assert.ok(Math.abs(a.distanceTo(joint)-.5)<1e-6&&Math.abs(joint.distanceTo(tip)-.5)<1e-6)
  assert.ok(Math.abs(.17+stride(.17,-1).forward-stride(0,-1).forward)<1e-6)
  const time=c.jobs[0].a+7
  for(const speed of [1,10,100])for(const fps of [30,60,120]){
    const frames=7*60*fps/speed
    assert.deepEqual(movement(c,c.jobs[0].a+frames*speed/60/fps),movement(c,time))
  }
  const profile=structuredClone(h)
  const child=fork(profile,h.list[2],'X',trial(c).p)
  assert.equal(lineage(profile.list,child,c.start).id,'C')
  assert.equal(freeze(c,c.weeks[2]).fixed.length,10)
})
test('T13 hai nguồn, vùng phủ, chồng lấn, tạm dừng và thiếu',()=>{
  const keys='id,a,b,zone,source,category,coverage'
  const rows=parseLog(keys+'\n1,30000000,30000090,UTC,Cam,Word,90\n2,30000040,30000120,UTC,B,Editor,100\n3,30000120,30000200,UTC,Cam,Sleep,10',keys)
  assert.equal(unique([...rows,...rows]).length,3)
  assert.equal(coverage(rows,{a:30000000,b:30001000}),120)
  assert.equal(coverage(rows,{a:30002000,b:30003000}),0)
  assert.deepEqual(parseLog(JSON.stringify({version:1,sessions:rows}),keys),rows)
  assert.throws(()=>parseLog('{"version":4}',keys))
})
test('T14 kiểm tra liên kết vòng, đơn vị, số, ID và phiên bản',()=>{
  assert.deepEqual(validate(lib),lib)
  for(const value of [-1,1e20,Infinity,NaN,1.1]){
    const copy=structuredClone(lib)
    copy.profiles[0].list[0].p.weeks=value
    assert.throws(()=>validate(copy))
  }
  for(const k of ['unit','version','active'])assert.throws(()=>validate({...lib,[k]:'bad'}))
  const copy=structuredClone(lib)
  copy.profiles[0].list[1].parent='C'
  assert.throws(()=>validate(copy))
  copy.profiles[0].list[1].id='A'
  assert.throws(()=>validate(copy))
})
test('T15/T18 ICS UTF-8 và ghi điều chỉnh bất biến',()=>{
  const card=commit(c,'C',0,'Dời','Thiếu')
  const first=review(card,420,null,'Vắng',100,'1')
  assert.deepEqual(review(first,420,null,'Vắng',100,'1'),first)
  assert.deepEqual(result(first),{actual:420,delta:-180,left:3180})
  const later=review(first,540,300000,'Bổ sung',100,'2')
  assert.deepEqual(result(later),{actual:540,delta:-60,left:3060})
  assert.equal(result(review(later,null,null,'',0)),null)
  assert.equal(card.expected,600)
  const file=ics(card,'Đồ án dài'.repeat(8))
  assert.ok(file.split('\r\n').every(l=>Buffer.byteLength(l)<=75))
  const records=file.replaceAll('\r\n ','').split('BEGIN:VEVENT\r\n').slice(1)
  assert.equal(records.length,5)
  records.forEach((v,i)=>{
    const [id,,start,end,title]=v.split('\r\n')
    assert.ok(id.includes(card.tasks[i].id))
    assert.equal(title,'SUMMARY:'+(i<2?'Ca làm':'Đồ án dài'.repeat(8)))
    const parse=(x:string)=>Date.parse(x.split(':')[1].replace(/(....)(..)(..)T(..)(..)(..)Z/,'$1-$2-$3T$4:$5:$6Z'))/60000
    assert.deepEqual([parse(start),parse(end)],[card.tasks[i].a,card.tasks[i].b])
  })
})
test('G6 chuỗi giả lập 12 tuần, dự báo chỉ dùng quá khứ',()=>{
  const series=[7,8,6,7,null,0,5,9,8,null,4,9]
  const run=backtest(series,10)
  assert.equal(run[0].median,7)
  assert.equal(run[0].week,5)
  assert.deepEqual(backtest([...series.slice(0,11),1],10).slice(0,-1),run.slice(0,-1))
  const mae=(key:'original'|'last'|'median')=>run.reduce((s,row)=>s+Math.abs(row.actual-row[key]!),0)/run.length
  console.log({synthetic:true,n:run.length,original:mae('original'),last:mae('last'),median:mae('median')})
})
test('T18 tổng tuần thay đổi cả lịch, sổ tiền và kỳ tiếp theo, giữ lịch gốc',()=>{
  const card=commit(c,'C',0,'Dời','Thiếu')
  for(const minutes of [0,420,450,540,720]){
    const revised=review(card,minutes,220000,'Ghi tổng',100)
    const p=adapt(c,revised)
    const plan=schedule(p)
    assert.ok(verify(plan))
    assert.equal(atTime(plan,card.b).done,minutes)
    assert.equal(commit(plan,'D',1,'','').prior,minutes)
    assert.equal(atTime(plan,card.b).paid,220000)
    assert.equal(plan.income,2920000)
    assert.equal(project(plan,preset('')).balance,2920000)
    assert.equal(plan.tasks.filter(t=>t.a>=card.b&&t.kind==='study').reduce((n,t)=>n+t.b-t.a,0),Math.min(3480,3600-minutes))
    assert.equal(plan.missing,Math.max(0,120-minutes))
    assert.equal(c.income,3000000)
    assert.ok(solve(p).options.every(verify))
    assert.throws(()=>adapt(plan,revised))
  }
  const copy=structuredClone(lib)
  copy.profiles[0].cards=[card]
  validate(copy)
  card.money+=1
  assert.throws(()=>validate(copy))
})
