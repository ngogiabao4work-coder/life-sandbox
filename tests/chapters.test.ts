import assert from 'node:assert/strict'
import test from 'node:test'
import {starter,parseLife} from '../src/domain/biography.ts'
import {focus} from '../src/engine/innerLife.ts'
import {advance,automatic,begin} from '../src/engine/lifetime.ts'
import {encounter,chance} from '../src/engine/encounters.ts'
import {simulate} from '../src/engine/prospects.ts'
import {route,outing} from '../src/scene/neighborhood.ts'
import {snapshot} from '../src/scene/lifePose.ts'
import {decode,tree,fresh} from '../src/storage/lifetree.ts'

const p={...starter(),month:'2026-12'}
test('4.0 · Một lời kể tiếng Việt tạo hai hướng, nỗi lo và các ưu tiên có thể sửa',()=>{
  const draft=parseLife('Em 20 tuổi, đang học đại học, gia đình không khá giả lắm. Em thích làm game nhưng sợ nghỉ học rồi thất bại. Em cũng muốn có thời gian cho người yêu và bố mẹ.',p)
  assert.equal(draft.partner,true)
  assert.equal(draft.priority,0)
  assert.equal(draft.goal,'làm game')
  assert.deepEqual(draft.routes,[0,2])
  assert.match(draft.worry,/nghỉ học/)
  assert.equal(draft.savings,3000)
  assert.equal(parseLife('Gia đình không khá giả. Có 18 triệu tiết kiệm.',p).savings,18000)
})
test('4.0 · Cùng biến cố, cách ứng phó làm đổi tự tin và giờ luyện về sau',()=>{
  const cautious={...p,response:0}
  const bold={...p,response:2}
  const a=advance(cautious,begin(cautious,true),'loss')
  const b=advance(bold,begin(bold,true),'loss')
  assert.ok(a.inner.confidence<60&&b.inner.confidence>60)
  assert.ok(a.inner.fear>b.inner.fear)
  assert.ok(focus(a.mind,a.inner)<focus(b.mind,b.inner))
  assert.ok(advance(cautious,a,'study').practice<advance(bold,b,'study').practice)
  const after=advance(cautious,a,'reflect')
  assert.ok(after.inner.regret<a.inner.regret)
  assert.ok(after.inner.fear<a.inner.fear)
})
test('4.0 · Tự sống, đi xa và gặp lại, không thay đổi ký ức nhánh cũ',()=>{
  const t=tree(fresh(p))
  let left=false,returned=false
  for(let i=0;i<120;i++){
    const before=t.nodes[t.l.at].ties[1]
    t.choose('normal')
    const after=t.nodes[t.l.at].ties[1]
    if(after.awayUntil>i+1)left=true
    if(before.awayUntil===i+1)returned=true
  }
  assert.ok(left&&returned)
  assert.ok(t.nodes[120].ties[1].wins>=5)
  const path=structuredClone(t.nodes[120])
  t.l.at=0
  t.choose('listen1')
  assert.deepEqual(t.nodes[120],path)
  assert.ok(t.nodes[t.l.at].ties[1].trust>t.nodes[0].ties[1].trust)
  assert.ok(t.nodes[t.l.at].ties[1].respect>t.nodes[0].ties[1].respect)
  assert.ok(t.nodes[t.l.at].ties[1].affection>t.nodes[0].ties[1].affection)
  assert.deepEqual(tree(structuredClone(t.l)).nodes,t.nodes)
})
test('4.0 · Cùng lịch làm việc, xung đột có thể hàn gắn và cô đơn tích lũy',()=>{
  let s=begin(p,false)
  for(let n=0;n<12;n++)s=advance(p,s,'work')
  assert.ok(s.inner.loneliness>=55)
  const v=s.ties.findIndex(t=>t.known&&t.conflict>0)
  assert.ok(v>=0)
  const next=advance(p,s,('repair'+v) as 'repair0')
  assert.ok(next.ties[v].conflict<s.ties[v].conflict)
  assert.ok(next.ties[v].trust>s.ties[v].trust)
})
test('4.0 · Gia đình, chi phí nuôi con, thời gian và tuổi về hưu',()=>{
  const couple={...p,partner:true,age:56}
  const a=advance(couple,begin(couple,true),'promise')
  const b=advance(couple,a,'family')
  assert.ok(b.married)
  assert.equal(b.spent,p.bills+2000)
  assert.equal(snapshot(couple,b,'town').childAge,0)
  assert.equal(snapshot(couple,{...b,n:b.n+36},'town').childAge,3)
  assert.equal(advance(couple,{...b,n:b.n+215},'normal').spent,p.bills)
  const r=advance(couple,b,'retire')
  assert.ok(r.retired)
  assert.equal(r.earned,3150)
  assert.equal(advance(couple,r,'job').retired,false)
})
test('4.0 · 200 cặp, đảo lựa chọn đảo đúng kết quả, giữ nguyên gốc',()=>{
  const origin=begin(p,false)
  const first=simulate({profile:p,origin,actions:['team','work'],horizon:12})
  const second=simulate({profile:p,origin,actions:['work','team'],horizon:12})
  assert.deepEqual(first,second.reverse())
  assert.deepEqual(origin,begin(p,false))
  const identical=simulate({profile:p,origin,actions:['work','work'],horizon:12})
  assert.deepEqual(identical[0],identical[1])
  assert.ok(first.some(v=>v.cash.low<v.cash.high||v.joy.low<v.joy.high))
})
test('4.0 · Đủ tình huống khác nhau sau 120 tháng theo 5 chiến lược',()=>{
  for(const mode of ['balance','work','study','normal','build']){
    let s=begin(p,false)
    const counts=new Map<string,number>()
    for(let n=0;n<120;n++){
      const name=encounter(p,s).title
      counts.set(name,(counts.get(name)??0)+1)
      const prev=s
      s=advance(p,s,automatic(p,s,mode))
      if(mode==='balance'&&prev.unemployed)assert.equal(s.unemployed,0)
      assert.equal(s.cash,prev.cash+s.earned-s.spent)
    }
    assert.ok(counts.size>=27)
    assert.ok(Math.max(...counts.values())<20)
  }
})
test('4.0 · Cắt giảm nhân sự và tự tìm việc',()=>{
  const profile={...p,role:1}
  const n=Array.from({length:1000},(_,i)=>i+3).find(i=>chance(profile,i,313)<.018)!
  const jobless=advance(profile,{...begin(profile,true),n},'normal')
  assert.equal(jobless.earned,0)
  assert.ok(jobless.unemployed)
  assert.ok(encounter(profile,jobless).choices.includes('job'))
  assert.equal(advance(profile,jobless,automatic(profile,jobless,'balance')).role,1)
})
test('4.0 · Quãng đường liên tục qua các góc cua và bước chân đúng tốc độ',()=>{
  const view=snapshot(p,begin(p,false),'town')
  for(let i=0;i<500;i++){
    const a=route(i/10),b=route(i/10+.001)
    assert.ok(Math.abs(.001-Math.hypot(a.x-b.x,a.z-b.z))<1e-7)
  }
  const pose=outing(view,3)
  assert.deepEqual(pose,outing(view,3))
  assert.ok(pose.walking&&pose.outdoor)
  assert.equal(snapshot(p,begin(p,false),'sleep').pose(0).sleeping,true)
})
test('4.0 · Nhập hồ sơ kiểu 3.0 và lưu phản hồi theo mốc',()=>{
  const life=JSON.parse(JSON.stringify(fresh(p)))
  delete life.goals
  for(const k of ['confidence','worry','discipline','response'])delete life.bio[k]
  life.steps=[{parent:0,action:'team'},{parent:0,action:'work'}]
  const shelf=decode(JSON.stringify({version:1,lives:[life],current:0}))
  const t=tree(shelf.lives[0])
  assert.deepEqual(t.children[0],[1,2])
  t.l.goals.push({at:2,task:'Gọi về nhà',done:true,note:'Đã gọi'})
  assert.deepEqual(decode(JSON.stringify(shelf)),shelf)
})
