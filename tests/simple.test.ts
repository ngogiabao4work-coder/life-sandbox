import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,arrange,avoidBusy,newGoal,zone} from '../src/engine/simple.ts'
import {instant,length,stamp} from '../src/domain/calendar.ts'

const from=instant('2027-03-01',zone,1080)
const goal={...newGoal(),title:'Đề cương',from,minutes:720,days:[1,3,5],end:1320,deadline:'2027-03-07'}

test('12 giờ trong 3 buổi, đúng mốc và quá mốc một phút',()=>{
  const full=arrange(goal)
  assert.deepEqual(full.sessions.map(length),[240,240,240])
  assert.equal(stamp(full.plan.finish,zone,'input'),'2027-03-05T22:00')
  assert.equal(arrange({...goal,from:from+1}).plan.missing,240)
  assert.equal(arrange({...goal,deadline:'2027-03-04'}).plan.missing,240)
  assert.equal(arrange({...goal,minutes:495}).sessions.at(-1)!.b,from+4*1440+15)
})

test('Giờ trùng, sát nhau, làm xong, bỏ buổi và quá hạn',()=>{
  const one=arrange(goal).sessions[0]
  const blocked=avoidBusy(goal,[{a:one.b-1,b:one.b+1}])
  assert.equal(arrange(blocked).plan.missing,240)
  assert.equal(arrange(avoidBusy(goal,[{a:one.b,b:one.b+1}])).plan.missing,0)
  const done=advance(goal,'done')
  assert.equal(arrange(done).completed,240)
  assert.equal(arrange(done).sessions.length,2)
  const skipped=advance(done,'skip',from)
  assert.equal(arrange(skipped).plan.missing,240)
  assert.equal(arrange(skipped).sessions.length,1)
  assert.equal(arrange(advance(done,'skip',from+10*1440)).sessions.length,0)
  assert.throws(()=>arrange({...done,minutes:60}))
})
