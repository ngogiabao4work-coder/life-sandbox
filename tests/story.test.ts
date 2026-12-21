import test from 'node:test'
import assert from 'node:assert/strict'
import {starter,dateAt,parseLife,ageAt} from '../src/domain/biography.ts'
import {advance,automatic,begin} from '../src/engine/lifetime.ts'
import {capacity} from '../src/engine/mind.ts'
import {encounter} from '../src/engine/encounters.ts'
import {connect,network} from '../src/engine/relationships.ts'
import {fresh,tree,decode,library} from '../src/storage/lifetree.ts'
import {snapshot} from '../src/scene/lifePose.ts'
const p={...starter(),month:'2026-12'}
const start=begin(p,false)
test('Cây · hai quyết định cùng tháng, hồi phục đầy đủ, không ghi đè tổ tiên',()=>{
  const t=tree(fresh(p))
  const copy=structuredClone(t.nodes[0])
  t.choose('team')
  t.l.at=0
  t.choose('work')
  assert.deepEqual(t.nodes[0],copy)
  assert.equal(t.common(1,2),0)
  assert.equal(t.nodes[1].ties[1].bond,70)
  assert.equal(t.nodes[2].ties[1].bond,55)
  assert.equal(t.nodes[1].cash,14100)
  assert.equal(t.nodes[2].cash,16980)
  assert.equal(t.nodes[1].mind.stress,24)
  assert.equal(t.nodes[2].mind.stress,34)
  assert.ok(encounter(p,t.nodes[1]).choices.includes('launch'))
  assert.ok(encounter(p,t.nodes[2]).choices.includes('accept'))
  t.l.at=0
  t.choose('team')
  assert.equal(t.l.at,1)
  assert.equal(t.l.steps.length,2)
  const saved=decode(JSON.stringify({version:1,current:0,lives:[t.l]}))
  assert.deepEqual(tree(saved.lives[0]).nodes,t.nodes)
})
test('Tua 10 năm theo năm hướng, giữ mọi mốc và cân đối sổ tiền',()=>{
  for(const mode of ['balance','study','work','normal','build']){
    const t=tree(fresh(p))
    for(let i=0;i<120;i++){
      const before=t.nodes[t.l.at]
      t.choose(automatic(p,before,mode))
      const s=t.nodes[t.l.at]
      assert.equal(s.cash,before.cash+s.earned-s.spent)
      assert.ok([...Object.values(s.mind),...s.ties.map(v=>v.bond)].every(v=>v>=0&&v<=100))
    }
    assert.equal(t.ancestry(t.l.at).length,121)
    assert.equal(ageAt(p,t.nodes[t.l.at].n),30)
    assert.equal(dateAt(p,t.nodes[t.l.at].n),'12/2036')
    assert.deepEqual(tree(structuredClone(t.l)).nodes,t.nodes)
  }
})
test('Tâm lý · áp lực ảnh hưởng khối lượng luyện tập, nghỉ ngơi hồi phục',()=>{
  const tired=begin({...p,stress:90,energy:15},true)
  const a=advance(p,tired,'study'),b=advance(p,start,'study')
  assert.ok(capacity(tired.mind)<capacity(start.mind))
  assert.ok(a.practice<b.practice)
  const r=advance(p,tired,'relax')
  assert.ok(r.mind.energy>a.mind.energy)
  assert.ok(r.mind.stress<a.mind.stress)
  assert.equal(advance({...p,sensitivity:2},start,'work').mind.stress>advance({...p,sensitivity:0},start,'work').mind.stress,true)
})
test('Tình bạn · lời đáp đúng người, lỡ hẹn hai lần thì gọi trước, hàn gắn',()=>{
  const c=connect(network(p),0,0,1,false,'Ghé nhà',false)
  assert.match(c.reply,/về nhà/)
  const d=connect(c.ties,1,-1,1,false,'',false)
  assert.equal(d.ties[1].missed,2)
  const e=connect(d.ties,2,1,1,false,'Gặp lại',false)
  assert.equal(e.ties[1].missed,0)
  assert.match(e.reply,/từ từ/)
  assert.equal(e.ties[1].memory,'Một cuộc gọi ngắn')
  assert.equal(connect(e.ties,3,1,1,false,'Gặp lại',false).ties[1].memory,'Gặp lại')
})
test('Hẹn hò, bỏ lỡ, chia tay, quay về thời điểm trước',()=>{
  const t=tree(fresh(p))
  t.choose('date')
  for(let i=0;i<11;i++)t.choose('work')
  assert.ok(t.nodes[12].ties[3].bond<t.nodes[1].ties[3].bond)
  t.choose('split')
  assert.equal(t.nodes[13].ties[3].known,false)
  t.l.at=1
  t.choose('meet3')
  assert.equal(t.nodes[14].ties[3].known,true)
  assert.equal(t.common(13,14),1)
})
test('Đổi nhà, du học, kinh doanh · phí đầu kỳ, cuộc gọi và mất nguồn thu',()=>{
  const house=advance(p,start,'move')
  assert.equal(house.spent,11500)
  const abroad=advance(p,house,'travel')
  assert.equal(abroad.spent,15500)
  const call=advance(p,abroad,'meet0')
  assert.equal(call.spent,7500)
  assert.equal(call.place,'phone')
  assert.ok(snapshot(p,call).look.calling)
  const business=advance(p,call,'startup')
  assert.equal(business.spent,7500)
  const loss=advance(p,business,'loss')
  assert.equal(loss.earned,0)
  assert.equal(loss.spent,5500)
  assert.ok(loss.cash<0)
  assert.ok(loss.reasons.some(r=>r.includes('Số dư âm')))
})
test('Kỹ năng, tốt nghiệp và cơ hội nhờ mối quan hệ',()=>{
  let s=start
  for(let i=0;i<24;i++)s=advance(p,s,'study')
  assert.ok(s.cash<0)
  assert.ok(encounter(p,s).choices.includes('graduate'))
  assert.equal(advance(p,s,'graduate').role,1)
  const trusted=begin({...p,bonds:[10,20,90]},true)
  assert.equal(advance(p,trusted,'accept').earned,10800)
  assert.equal(advance(p,start,'accept').earned,9900)
  assert.ok(advance(p,trusted,'mentor').skill>advance(p,trusted,'study').skill)
})
test('Tiếng Việt · nhận tuổi, câu hỏi, thu chi, ưu tiên gia đình',()=>{
  const q=parseLife('Mình tên Vy, 22 tuổi, đang học đại học, hướng nội. Lương 8,5 triệu, chi tiêu 4 triệu, có 12 triệu tiết kiệm. Mình nên du học hay ở gần gia đình?',p)
  assert.deepEqual([q.name,q.age,q.role,q.personality,q.salary,q.bills,q.savings],['Vy',22,0,0,8500,4000,12000])
  assert.deepEqual(q.routes,[4,5])
  assert.equal(advance(q,begin(q,true),'pathB').contact,0)
  assert.deepEqual(parseLife('Em 20 tuổi, đang học đại học, có 15 triệu tiết kiệm. Em đang phân vân giữa việc tiếp tục học và nghỉ để theo đuổi đam mê làm game.',p).routes,[0,2])
})
test('Tệp sai cấu trúc và cửa sổ cũ không phá bản đang có',()=>{
  const db={version:1,current:0,lives:[fresh(p)]}
  db.lives[0].steps.push({parent:1,action:'date'})
  assert.throws(()=>decode(JSON.stringify(db)))
  let saved=''
  const access=()=>({getItem:()=>saved||null,setItem:(_:string,s:string)=>{saved=s}} as Storage)
  const a=library(access),b=library(access)
  a.persist()
  b.add(fresh(p,true))
  b.persist()
  assert.match(b.warning(),/khác/)
  assert.equal(decode(saved).lives.length,1)
  saved='broken'
  const damaged=library(access)
  damaged.persist()
  assert.equal(saved,'broken')
  assert.match(damaged.warning(),/đọc/)
})
test('Cảnh lấy đúng hành động, chuyển động và tuổi trên nhánh',()=>{
  const walk=snapshot(p,advance(p,start,'relax'))
  assert.ok(walk.pose(1).walking)
  assert.ok(walk.pose(3).distance>walk.pose(1).distance)
  assert.deepEqual(walk.pose(1),walk.pose(1))
  assert.equal(snapshot(p,advance(p,start,'work')).pose(0).working,true)
  assert.equal(snapshot(p,advance(p,start,'meet0')).who,0)
  assert.equal(snapshot(p,{...start,n:480}).look.age,60)
})
