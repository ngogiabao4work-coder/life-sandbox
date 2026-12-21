import {z} from 'zod'
import {model,scenario,uid,type Config} from '../domain/state.ts'
import {example} from '../domain/sample.ts'
import {calendar,schedule} from './schedule.ts'
import {verify} from './verifier.ts'
import {commit,commitment,session,unique} from './feedback.ts'
import {budget,preset} from './cashflow.ts'
import {solve} from './solver.ts'

const branch=scenario.extend({budget})
export type Branch=z.infer<typeof branch>
const profile=z.strictObject({
  id:z.string().regex(/^[a-zA-Z0-9_-]{1,60}$/),kind:z.enum(['project','skill','school','house']),sample:z.boolean(),
  name:z.string().max(120),selected:z.string(),list:z.array(branch).min(1).max(150),
  cards:z.array(commitment).max(200),logs:z.array(session).max(5000)
})
export type Profile=z.infer<typeof profile>
export const library=z.strictObject({version:z.literal(1),unit:z.literal('VND/min'),active:z.string(),
  profiles:z.array(profile).min(1).max(25),kilo:z.boolean()})
export type Library=z.infer<typeof library>
export const titles={project:'Đồ án & làm thêm',skill:'Học kỹ năng hay nhận dự án',school:'Học tiếp hay đi làm',house:'Chuyển nhà hay ở lại'}
export function create(kind:Profile['kind']='project',blank=false):Profile{
  const p=example(blank)
  if(!blank&&kind==='skill')Object.assign(p,{title:'Luyện thiết kế',need:2400,minimum:1800000,pay:180000,rest:10,product:'Một bộ nhận diện'})
  if(!blank&&['house','school'].includes(kind))Object.assign(p,{title:kind==='house'?'Xem nhà':'Tìm hiểu khóa học',
    need:120,minimum:0,reserve:0,pay:0,free:[{day:5,start:480,end:600,shift:false}]})
  const slots=calendar(p).slots.filter(s=>s.shift)
  p.shifts=slots.filter((_,i)=>i%3!==2).map(s=>s.a)
  const labels={project:['2 ca / tuần','3 ca / tuần'],skill:['Học kỹ năng','Nhận dự án'],school:['Đi làm ngay','Học tiếp'],house:['Ở lại','Chuyển nhà']}
  const a:Branch={id:'A',name:blank?'Lịch gốc':labels[kind][0],at:p.cut,model,parent:null,p,budget:preset(blank?'':kind)}
  const b={...a,id:'B',parent:'A',name:labels[kind][1],budget:preset(kind,true),p:{...p,shifts:slots.map(s=>s.a)}}
  const list=[a]
  if(!blank){
    list.push(b)
    if(slots.length){
      const r=solve(p).options[0]
      if(r)list.push({...a,parent:'A',id:'C',name:'Gợi ý',p:r.p})
    }
  }
  return {id:uid(),kind,sample:!blank,name:titles[kind],selected:'A',list,cards:[],logs:[]}
}
export function fresh():Library{
  const first=create()
  return {version:1,unit:'VND/min',profiles:[first],active:first.id,kilo:false}
}
export function fork(profile:Profile,parent:Branch,name:string,p:Config,at=p.cut){
  const id=uid()
  const child={...parent,id,name,p,at,parent:parent.id}
  profile.list.push(child)
  profile.selected=id
  return child
}
export function validate(raw:unknown){
  const lib=library.parse(raw)
  if(!lib.profiles.some(x=>x.id===lib.active)||new Set(lib.profiles.map(x=>x.id)).size!==lib.profiles.length)
    throw Error('Hồ sơ thiếu hoặc trùng')
  for(const h of lib.profiles){
    if(h.list[0].id!=='A'||h.list[0].parent!==null)throw Error('Thiếu lịch gốc A.')
    const seen=new Set<string>()
    const plans=new Map<string,ReturnType<typeof schedule>>()
    for(const b of h.list){
      if(seen.has(b.id)||(b.parent!==null&&!seen.has(b.parent)))throw Error('Nhánh trùng, vòng hoặc thiếu cha.')
      seen.add(b.id)
      const r=schedule(b.p)
      if(!verify(r)||b.at<r.start||b.at>r.end)throw Error('Lịch lỗi tại '+b.name)
      plans.set(b.id,r)
    }
    const keys=new Set<string>()
    for(const c of h.cards){
      const key=c.branch+'-'+c.week
      if(keys.has(key)||new Set(c.reviews.map(v=>v.id)).size!==c.reviews.length)throw Error('Trùng tuần hoặc lần ghi.')
      keys.add(key)
      const r=plans.get(c.branch)
      if(!r||c.week>=r.p.weeks)throw Error('Mất tuần hoặc nhánh của bản chốt.')
      const original=commit(r,c.branch,c.week,c.note,c.stop)
      if(c.a!==original.a||c.b!==original.b||c.prior!==original.prior||c.goal!==original.goal||
         c.money!==original.money||c.expected!==original.expected||c.reviews.some(v=>v.minutes!==null&&v.minutes>c.b-c.a)||
         JSON.stringify(c.tasks)!==JSON.stringify(original.tasks))throw Error('Bản chốt không khớp lịch.')
    }
    if(!seen.has(h.selected)||h.cards.some(c=>!seen.has(c.branch)))throw Error('Mất liên kết nhánh')
    if(new Set(h.cards.map(c=>c.id)).size!==h.cards.length||unique(h.logs).length!==h.logs.length)throw Error('Trùng mã bản chốt hoặc phiên.')
  }
  return lib
}
export function lineage(list:Branch[],b:Branch,t:number){
  let ref=b
  while(ref.parent&&ref.at>t)ref=list.find(x=>x.id===ref.parent)!
  return ref
}
export function descendants(h:Profile,id:string){
  const ids=new Set([id])
  for(const b of h.list)if(b.parent&&ids.has(b.parent))ids.add(b.id)
  return ids
}
