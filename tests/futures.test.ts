import test from 'node:test'
import assert from 'node:assert/strict'
import {compareLives,decisionSchema,examples,original,routine,scenePlan,weekOf,zone} from '../src/engine/futures.ts'
import {instant,length,stamp} from '../src/domain/calendar.ts'
import {atTime} from '../src/engine/schedule.ts'
import {movement} from '../src/scene/routine.ts'
import {highlights} from '../src/ui/lifePlayback.ts'

const sample=()=>({...examples()[0],date:'2027-03-01'})
test('Ba tháng từ 1/3/2027 · thu chi và 66 ngày làm việc',()=>{
  const [a,b]=compareLives(sample(),original())
  assert.deepEqual([a[2].cash,b[2].cash],[33_000_000,11_000_000])
  assert.deepEqual([a[2].focus,b[2].focus],[66*60,66*300])
  assert.equal(a[2].personal,92*960-66*600)
  assert.equal(b[2].personal,a[2].personal)
  assert.equal(weekOf(a,a[0].days[0].start).flatMap(routine).length,10)
  for(const path of [a,b]){
    for(const m of path){
      assert.equal(m.cash,15_000_000+m.income-m.spent)
      assert.equal(m.low,Math.min(15_000_000,...m.rows.map(r=>r.balance)))
      for(const day of m.days){
        const slots=routine(day)
        assert.equal(slots.reduce((s,t)=>s+length(t),0)+day.personal,960)
        assert.ok(slots.every((t,i)=>t.b<=day.start+1320&&(!i||slots[i-1].b<=t.a)))
      }
    }
  }
})
test('Đổi hướng trong tháng 3, có chi ban đầu ở cả hai mốc và mất một lần lương',()=>{
  const d=sample()
  d.options[0].upfront=800_000
  const [a,b]=compareLives(d,{switchAt:3,shock:3,expense:2_000_000,unpaid:true})
  assert.deepEqual(a.slice(0,2),b.slice(0,2))
  assert.equal(b[2].cash,15_000_000-800_000+2*6_000_000-4_000_000-6_000_000-2_000_000)
  assert.equal(b[3].cash,b[2].cash)
  assert.equal(b[2].days[0].choice.name,d.options[1].name)
  assert.equal(a[2].cash-b[2].cash,4_000_000)
  assert.deepEqual(compareLives(d,original())[0][1],a[1])
})
test('Hết tiền trước ngày nhận lương dù cuối kỳ dương, 31 tháng 1 năm nhuận',()=>{
  const d=sample()
  d.date='2028-01-31'
  d.cost=2_900_001
  d.savings=100_000
  const [a]=compareLives(d,original())
  assert.equal(a[0].days.length,29)
  assert.equal(a[1].days.at(-1)!.date,'2028-03-30')
  assert.equal(a[0].first,instant('2028-02-01',zone,420))
  assert.equal(a[0].low,-2_800_001)
  assert.equal(a[0].cash,9_199_999)
  assert.equal(a[11].spent,d.cost*12)
})
test('Cùng một mốc cho hai hoạt động, đi về, nghỉ, ngày trống và tua lại',()=>{
  const d=sample()
  const [a,b]=compareLives(d,original())
  const t=instant(d.date,zone)
  const left=scenePlan(a[0].days[0],d.goal),right=scenePlan(b[0].days[0],d.goal)
  const moments=highlights(left,right,t)
  assert.ok([480,510,780,810,990,1325].every(m=>moments.includes(m)))
  assert.equal(atTime(left,t+480).segment?.kind,'outbound')
  assert.equal(atTime(left,t+990).segment?.kind,'return')
  const initial=movement(left,t+600)
  assert.ok(initial.working&&movement(right,t+600).sit===1)
  assert.equal(movement(left,t+1321,1321,1320).sleeping,true)
  assert.deepEqual(movement(left,t+600),initial)
  assert.equal(routine(a[0].days[6]).length,0)
  assert.equal(stamp(left.tasks[0].a,zone,'time'),'08:00')
})
test('Gỡ mọi khoản tiền, đảo A và B, chặn ngày quá tải',()=>{
  const d=sample()
  d.savings=d.cost=0
  for(const v of d.options)v.income=v.upfront=0
  const result=compareLives(d,original())
  assert.equal(result[1][11].cash,0)
  assert.equal(result[1][11].first,undefined)
  d.options.reverse()
  assert.deepEqual(compareLives(d,original()),result.reverse())
  d.options[1].focus=840
  assert.equal(decisionSchema.safeParse(d).success,false)
})
