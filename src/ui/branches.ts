import {explain} from './assumptions.ts'
import {type Tree} from '../storage/lifetree.ts'
import {ageAt,dateAt,roles} from '../domain/biography.ts'
import {label} from '../engine/encounters.ts'
import {feeling,mindNames} from '../engine/mind.ts'
import {btn,icon,esc,table,money} from './components.ts'

export function titleAt(t:Tree,id:number){
  const m=t.nodes[id]
  const revision=t.l.steps[id-1]?.revision
  if(revision)return 'Đổi giả định · '+id
  return m.last?label(t.l.bio,m.last):'Điểm bắt đầu'
}
export function forkLabel(t:Tree,a:number,b:number){
  const base=t.common(a,b)
  const id=t.ancestry(a)[t.nodes[base].n+1]
  return id===undefined?'Trước lựa chọn':titleAt(t,id)
}
export function branches(t:Tree,selected:number,pinned:number|null){
  const {nodes,children,l}=t,p=l.bio
  const path=t.ancestry(selected)
  const turns=path.filter(id=>nodes[id].achievements.length).reverse()
  const today=nodes[selected]
  const history=path.slice(-12)
  const chart=history.map(id=>{
    const s=nodes[id]
    const hint=dateAt(p,s.n)+' · '+titleAt(t,id)+' · Hài lòng '+s.mind.joy+' · Áp lực '+s.mind.stress
    return btn('node:'+id,'<span style="height:'+s.mind.joy+'%"></span><span style="height:'+s.mind.stress+'%"></span>',undefined,'s-month',hint)
  }).join('')
  const timeline=turns.map(id=>btn('node:'+id,'<span><small>'+dateAt(p,nodes[id].n)+'</small>'+esc(nodes[id].achievements.join(' · '))+'</span>','Sparkles','s-turn')).join('')
  // Compress uninterrupted years into one stem. Expand a specific month with the slider.
  function stem(first:number):string{
    let end=first
    while(first!==0&&nodes[first].n>2&&children[end].length===1&&end!==selected&&end!==l.at&&end!==pinned)end=children[end][0]
    const last=nodes[end]
    const span=last.n-nodes[first].n
    const text=esc(titleAt(t,end))+(span?' <small>Từ '+dateAt(p,nodes[first].n)+' · '+esc(titleAt(t,first))+'</small>':'')
    const flag=(end===l.at?' · Đang sống':'')+(end===pinned?' · Đã ghim':'')
    const node=btn('node:'+end,'<span><small>'+dateAt(p,last.n)+flag+'</small>'+text+'</span>',
      children[end].length>1?'GitBranch':first===0?'Sprout':'Flower2','s-node'+(path.includes(end)?' on-path':'')+(end===selected?' picked':''))
    return '<li>'+node+(children[end].length?'<ul>'+children[end].map(stem).join('')+'</ul>':'')+'</li>'
  }
  return `<p>Chọn một mốc trên cây rồi sống tiếp. Mọi nhánh cũ vẫn được giữ.</p>
    <div class="treebar">${btn('pin',pinned===null?'Ghim để so':'So hai mốc','ArrowLeftRight')}${btn('resume','Sống từ đây','Play','primary')}</div>
    <div class="treebar">${btn('shrink','','Minimize','','Thu nhỏ')}${btn('grow','','Maximize','','Phóng to')}${btn('tree','Hiện tại','Focus')}
    <select aria-label="Năm trên nhánh" id="year41"><option value="">Năm</option>${path.filter(i=>nodes[i].n%12===0).map(i=>'<option value="'+i+'">'+dateAt(p,nodes[i].n)+'</option>').join('')}</select></div>
    <div class="tree-layout"><div><div class="s-tree"><ul>${stem(0)}</ul></div>
      ${turns.length?'<details><summary>Dấu mốc trên nhánh này ('+turns.length+')</summary><div class="s-turns">'+timeline+'</div></details>':''}</div>
    <div class="s-memory">${today.n>=2?`<small>${history.length} mốc gần đây · <b>Hài lòng</b> và <b>Áp lực</b></small>
      <div class="s-history">${chart}</div>`:''}<img id="v-photo" hidden alt="Khoảnh khắc của tháng đang xem"><div id="memory">${memory(t,selected,pinned)}</div>
    ${path.length>1?'<label>Chọn tháng trên nhánh này<input id="rewind" type="range" min="0" max="'+(path.length-1)+'" value="'+(path.length-1)+'"></label>':''}

    ${pinned!==null?btn('unpin','Bỏ ghim · '+esc(titleAt(t,pinned)),'X','textlink'):''}</div></div>`
}
export function memory(t:Tree,id:number,pinned:number|null){
  const s=t.nodes[id],p=t.l.bio
  return `<small>${dateAt(p,s.n)} · ${ageAt(p,s.n)} tuổi · ${s.retired?'Nghỉ hưu':roles[s.role]}</small>
  <h3>${esc(titleAt(t,id))}</h3>
  ${s.contract?'<small>'+esc(explain(s.contract))+' · Từ mốc '+dateAt(p,s.origin??0)+'</small>':''}
  ${s.story!==titleAt(t,id)?'<p>'+esc(s.story)+'</p>':''}
  ${s.reply?'<p>'+esc(p.people[s.contact])+' '+esc(s.reply)+'</p>':''}
  ${s.achievements.map(a=>'<p>'+icon('Sparkles')+' '+esc(a)+'</p>').join('')}
  ${s.news.map(line=>'<small>'+esc(line)+'</small>').join('')}
  <p>${feeling(s.mind)} · ${money(s.cash*1000)}</p>
  <small>Hài lòng ${s.mind.joy} · Áp lực ${s.mind.stress} · Năng lượng ${s.mind.energy}</small>
  <small>${esc(s.reasons.slice(0,2).join(' '))}</small>
  ${pinned!==null?'<p>Đã ghim '+dateAt(p,t.nodes[pinned].n)+'. Chọn mốc thứ hai để đối chiếu.</p>':''}`
}
export function comparison(t:Tree,a:number,b:number){
  const p=t.l.bio,base=t.common(a,b),x=t.nodes[a],y=t.nodes[b]
  const pair=[x,y]
  const tieRows=p.people.flatMap((name,i)=>pair.some(s=>s.ties[i].known)?
    [[esc(name),...pair.map(s=>s.ties[i].known?s.ties[i].bond:'—')]]:[])
  const diff=x.cash-y.cash
  const equalTime=x.n===y.n
  const tie=x.ties.findIndex((v,i)=>v.known&&y.ties[i].known&&v.bond!==y.ties[i].bond)
  const contrast=diff===0?'Hai hướng có cùng số dư.':'Hướng '+(diff>0?'1':'2')+' có nhiều hơn '+money(Math.abs(diff)*1000)+'.'
  const point=(d:number)=>d===0?'bằng nhau':'hướng '+(d>0?'1':'2')+' cao hơn '+Math.abs(d)+' điểm'
  const shorter=x.n<y.n?a:b,longer=x.n<y.n?b:a
  const same=t.ancestry(longer)[Math.min(x.n,y.n)]
  return `<p>Cùng xuất phát từ ${dateAt(p,t.nodes[base].n)} · ${esc(titleAt(t,base))}</p>
    <div class="s-grid">${[a,b].map((id,i)=>'<div><small>Hướng '+(i+1)+'</small><strong>'+esc(forkLabel(t,id,i?a:b))+'</strong></div>').join('')}</div>
    ${x.n!==y.n?'<p class="s-note">Hai mốc cách nhau '+Math.abs(x.n-y.n)+' tháng. Thời gian tích lũy khác nhau.</p>':''}
    ${equalTime?'<p class="v-summary">'+contrast+' Năng lượng '+point(x.mind.energy-y.mind.energy)+'. '+(tie>=0?'Gắn bó với '+esc(p.people[tie])+' '+point(x.ties[tie].bond-y.ties[tie].bond)+'.':'Áp lực '+point(x.mind.stress-y.mind.stress)+'.')+'</p>':same!==shorter?btn('align','So cùng tháng','CalendarDays'):''}
    ${btn('swap','Đảo hướng','ArrowLeftRight','textlink')}${btn('changePair','Đổi mốc','GitBranch','textlink')}
    ${btn('twins','Gặp hai phiên bản của mình','Users','primary')}
    <details><summary>Xem bảng chỉ số mô phỏng</summary>${table(['Mốc','1 · '+dateAt(p,x.n),'2 · '+dateAt(p,y.n)],[
      ['Hiện tại',x.retired?'Nghỉ hưu':roles[x.role],y.retired?'Nghỉ hưu':roles[y.role]],['Cảm xúc',feeling(x.mind),feeling(y.mind)],
      ...Object.entries(mindNames).map(([key,name])=>[name,...pair.map(s=>s.mind[key as keyof typeof s.mind])]),
      ['Tự tin',x.inner.confidence,y.inner.confidence],['Cô đơn',x.inner.loneliness,y.inner.loneliness],
      ['Tiếc nuối',x.inner.regret,y.inner.regret],...tieRows,['Điểm kỹ năng',x.skill,y.skill],['Dự án thành công',x.completed,y.completed],
      ['Số dư',money(x.cash*1000),money(y.cash*1000)]
    ])}
    <small>Cảm xúc và mức gắn bó dùng thang 0–100. Dấu gạch ngang là người chưa quen hoặc đã chia tay.</small></details>
    ${btn('weekly','Việc tuần này ở mốc đang sống','CalendarCheck','v-week')}
    <div class="s-actions">${btn('tree','Xem cây','GitBranch')}${btn('resume:'+a,'Sống tiếp 1')}${btn('resume:'+b,'Sống tiếp 2','Play','primary')}</div>`
}
