import test from 'node:test'
import assert from 'node:assert/strict'
import {movement,climate} from '../src/scene/routine.ts'
import {moments} from '../src/ui/story.ts'
import {fresh} from '../src/engine/branches.ts'
import {schedule} from '../src/engine/schedule.ts'

const r=schedule(fresh().profiles[0].list[0].p)
test('Tốc độ bước, quay lại, tách đúng hai lượt, đọc sách và ngủ',()=>{
  const {a,b}=r.jobs[0]
  const before=movement(r,a)
  const after=movement(r,a+1/60)
  assert.ok(after.distance-before.distance>.89&&after.distance-before.distance<.95)
  assert.ok(Math.abs(after.x-before.x-after.distance)<.0001)
  assert.ok(movement(r,b-1).yaw<0)
  assert.equal(movement(r,r.start+12*60).reading,true)
  assert.equal(movement(r,r.start+23*60).sleeping,true)
  assert.deepEqual(climate(r,a),climate(r,a))
})
test('Mốc phim thuộc đúng tuần, tăng dần và có đủ phần đi, làm và cuối tuần',()=>{
  for(let i=0;i<r.p.weeks;i++){
    const m=moments(r,i)
    assert.ok(m.every((t,k)=>t>=r.weeks[i]&&t<r.weeks[i+1]&&(!k||t>m[k-1])))
    assert.equal(m.at(-1),r.weeks[i+1]-1)
  }
  assert.deepEqual(moments(r,0).slice(0,2),[r.jobs[0].a,r.jobs[0].a+r.p.route])
})
