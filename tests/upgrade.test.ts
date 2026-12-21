import test from 'node:test'
import assert from 'node:assert/strict'
import {starter,parseLife} from '../src/domain/biography.ts'
import {begin,advance} from '../src/engine/lifetime.ts'
import {fresh,tree,decode} from '../src/storage/lifetree.ts'
import {simulate} from '../src/engine/prospects.ts'

const base={...starter(),month:'2026-12'}
const move=parseLife('Mình 28 tuổi, đã kết hôn. Mình phân vân giữa ở lại Hà Nội và chuyển vào Đà Nẵng.',base)
test('D01–02 · city and family',()=>{
  assert.equal(move.status,'married')
  assert.equal(begin(move,true).married,true)
  assert.equal(parseLife('Mình chưa kết hôn',base).status,'unknown')
  assert.equal(parseLife('Mình đã chia tay với người yêu',base).partner,false)
  assert.equal(parseLife('Đang hẹn hò',base).partner,true)
})
test('D03–04 · negation, money, goals',()=>{
  for(const phrase of ['không sợ thất bại','không còn sợ thất bại']){
    const p=parseLife('Mình '+phrase+'. Mình nên nghỉ việc hay tiếp tục làm ở đây?',base)
    assert.doesNotMatch(p.worry,/thất bại/)
    assert.notEqual(p.goal,p.alternatives[1])
    assert.equal(p.clarify,true)
  }
  assert.equal(parseLife('Mình có 12,5 triệu, sợ thất bại',base).savings,12500)
  assert.equal(parseLife('Mình có 0 đồng',base).savings,0)
  assert.match(parseLife('Mình sợ thất bại.',base).worry,/thất bại/)
  assert.equal(parseLife('Mình không muốn nghỉ việc',base).goal,'Chưa xác định')
})

import {equivalent,fixedBudget,crossover} from '../src/domain/conditions.ts'
const a={income:12000,costs:9000,fixed:true}
const b={income:13000,costs:8000,fee:8000,fixed:true}
const profile={...move,options:[a,b] as [typeof a,typeof b]}
test('M01–02 · phí, thiếu trước lương và tính ngược',()=>{
  assert.ok(equivalent(move)&&!equivalent(profile))
  const A=fixedBudget(15000,a,6)!
  const B=fixedBudget(15000,b,6)!
  assert.deepEqual(crossover(A,B,8000,6),{equal:4,ahead:5,needed:12334})
  assert.equal(fixedBudget(15000,{...b,income:12333},6)!.final,A.final-2)
  assert.equal(crossover(A,{...B,net:3000},8000,6).ahead,null)
  assert.deepEqual(crossover(A,{...B,initial:8000},8000,6),{equal:null,ahead:4,needed:12167})
  for(const m of ['pathA','pathB'] as const){
    let state=begin(profile,true)
    for(let i=1;i<=12;i++){
      state=advance(profile,state,i===1?m:'normal')
      assert.equal(state.cash,m==='pathA'?15000+i*3000:7000+i*5000)
    }
  }
  const low={...profile,savings:5000}
  const next=advance(low,begin(low,true),'pathB')
  assert.equal(next.beforePay,-3000)
  assert.equal(next.cash,2000)
  const trials=simulate({profile:low,origin:begin(low,true),actions:['pathA','pathB'],horizon:3,fixed:true})
  assert.equal(trials[1].first,0)
  assert.equal(trials[1].short,200)
})
test('M03–04 · kết quả từng cặp, đổi tháng bắt đầu',()=>{
  const origin=begin(profile,true)
  const [left,right]=simulate({profile,origin,actions:['pathA','pathB'],horizon:12,fixed:true})
  assert.equal(left.wins+right.wins+left.equal,200)
  assert.equal(right.diff.median,16000)
  const t=tree(fresh(profile,true))
  t.choose('normal',{costs:10000,start:3})
  t.choose('normal')
  t.choose('normal')
  t.l.at=0
  t.choose('normal',{costs:5000,start:3})
  t.choose('normal')
  t.choose('normal')
  assert.equal(t.nodes[2].cash,t.nodes[5].cash)
  assert.equal(t.nodes[6].cash-t.nodes[3].cash,5000)
  const raw=JSON.stringify({version:1,current:0,lives:[t.l]})
  assert.deepEqual(tree(decode(raw).lives[0]).nodes,t.nodes)
  assert.throws(()=>decode(raw.replace('"parent":0','"parent":1')))
})
test('P02 · con từ đầu và ký ức riêng',()=>{
  const p={...move,childAge:4,careShare:50}
  const first=advance(p,begin(p,true),'normal')
  assert.equal(first.load-advance(move,begin(move,true),'normal').load,7)
  const t=tree(fresh(base))
  t.choose('team')
  for(let i=0;i<10;i++)t.choose('meet1')
  assert.equal(t.nodes[11].ties[1].milestones[0].month,1)
  t.l.at=0
  t.choose('work')
  assert.equal(t.nodes[12].ties[1].milestones.length,0)
})

test('D03 · phủ định và số 0 không bị ghi đè bằng mẫu',()=>{
  const p=parseLife('Con 2 tuổi. Mình 31 tuổi, không muốn nghỉ việc. Tài chính eo hẹp, có 0 đồng, lương 0 đồng.',base)
  assert.deepEqual([p.childAge,p.age,p.clarify,p.savings,p.salary],[2,31,false,0,0])
  assert.equal(parseLife('Mình đang yêu.',base).partner,true)
})
test('M03 · cùng chi hiệu lực và đổi sau kỳ so sánh',()=>{
  const p={...profile,options:[{}, {costs:move.bills,meetings:0}] as typeof move.options}
  assert.equal(equivalent(p),true)
  p.options=[{},{fee:5000,start:4}]
  assert.equal(equivalent(p,3),true)
  assert.equal(equivalent(p,4),false)
  const control={...profile,options:[a,a] as [typeof a,typeof a]}
  const pairs=simulate({profile:control,origin:begin(control,true),actions:['pathA','pathB'],horizon:12})
  assert.equal(pairs[0].equal,200)
  assert.deepEqual(pairs[0].diff,{low:0,median:0,high:0})
})
test('M04 · giữ khoản cọc đã trả qua hai lần sửa, hoàn đúng một lần',()=>{
  const t=tree(fresh(base))
  t.choose('normal',{refund:3,deposit:6000,fixed:true})
  t.l.at=0
  t.choose('normal',{fixed:true,deposit:6000,refund:3})
  assert.equal(t.l.steps.length,1)
  t.choose('normal',{deposit:3000,refund:2,fixed:true})
  t.choose('normal',{income:0,costs:0,fixed:true})
  t.choose('normal')
  assert.equal(t.nodes[3].earned,9000)
  assert.equal(t.nodes[4].earned,0)
  assert.deepEqual(tree(decode(JSON.stringify({version:1,current:0,lives:[t.l]})).lives[0]).nodes,t.nodes)
})
test('P02 · trùng tên, ở xa, chia ca chăm con',()=>{
  const p={...move,people:['An','An','An','An','An'],childAge:0,careShare:50}
  const s=advance(p,begin(p,true),'meet3',{away:true})
  assert.equal(s.sleep,p.sleep-.5)
  assert.equal(s.place,'phone')
  assert.equal(s.ties[3].visits,1)
  assert.equal(s.ties[1].visits,0)
})

import {encounter} from '../src/engine/encounters.ts'
test('P03 · phân biệt báo bận, biến cố, thất hứa và lời mời duy nhất',()=>{
  const start=advance(base,begin(base,false),'team')
  const missed=advance(base,start,'work')
  for(const action of ['decline','loss'] as const){
    const polite=advance(base,start,action)
    assert.ok(polite.ties[1].trust>missed.ties[1].trust)
    assert.equal(polite.ties[1].missed,0)
  }
  assert.ok(missed.ties[1].milestones.some(m=>m.line.includes('đã hẹn')))
  let s=begin(base,false),invitations=0
  for(let n=0;n<120;n++){
    if(encounter(base,s).title==='Một bản vẽ gửi tới bạn')invitations++
    s=advance(base,s,'work')
  }
  assert.equal(invitations,1)
})
