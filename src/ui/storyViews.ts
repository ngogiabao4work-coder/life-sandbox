import {equivalent,schedule} from '../domain/conditions.ts'
import {ageAt,dateAt,relatives,roles,styles,values,type Bio} from '../domain/biography.ts'
import {encounter,label,type Move} from '../engine/encounters.ts'
import {advance,rank,type Month} from '../engine/lifetime.ts'
import {characters} from '../engine/people.ts'
import {focus,innerNames,responses} from '../engine/innerLife.ts'
import {feeling,mindNames} from '../engine/mind.ts'
import {available,phoneOnly,busyReasons,closeness,schedules,wishes} from '../engine/relationships.ts'
import type {Tree,Life} from '../storage/lifetree.ts'
import {btn,esc,icon,select,check,money,type Icon} from './components.ts'

export const shell=`<div class="s-bar">
  <div class="logo"><span class="mark">${icon('TreePalm',28)}${icon('Waves',28)}</span><strong>Life Sandbox</strong></div>
  <nav class="nav41" aria-label="Điều hướng">
  ${btn('life','Cuộc sống','House','active41')}${btn('people','Mọi người','Users')}${btn('tree','Cây đời','GitBranch','','Cây cuộc đời')}${btn('mind','Tôi','Heart')}</nav>
  ${btn('new','<span>Tạo cuộc đời</span>','Plus','primary','Tạo cuộc đời')}${btn('menu','','Ellipsis','ghost','Menu và bản lưu')}</div>
  <div class="s-stage"><div id="scene" class="biography"></div>
    <div id="s-identity"></div><div id="s-controls"></div><div id="graphics"></div></div>
  <span class="sr41" id="month41" role="status"></span><div id="s-side" tabindex="-1"></div><div id="s-warning" role="alert"></div>
  <dialog id="s-modal" aria-labelledby="s-title"></dialog>`
const amount=(v:number)=>Math.abs(v)>=1000?(v/1000).toLocaleString('vi-VN',{maximumFractionDigits:3})+' tr':money(1000*v).replace(' ₫',' ₫')
const signed=(v:number)=>(v>0?'+':'')+v
const change=(n:number)=>n?' <em>('+signed(n)+')</em>':''
export const now=(t:Tree)=>t.nodes[t.l.at]
export function identity(p:Bio,s:Month,inside:boolean,paused:boolean,caption=''){
  const place={phone:'Gọi cho '+p.people[s.contact],friends:'Cùng '+p.people[s.contact],desk:'Bàn học',walk:'Dạo biển',home:s.home?'Căn hộ bên vịnh':p.home,work:'Ca làm'}
  return `<div class="s-id"><strong><span>${esc(p.name)}</span> · ${ageAt(p,s.n)} tuổi · ${feeling(s.mind)}<b class="date41"> · ${dateAt(p,s.n)}</b></strong>
  <small>${dateAt(p,s.n)} · ${s.retired?'Nghỉ hưu':roles[s.role]} · ${esc(caption||place[inside?'home':s.place])}</small></div>
  <div class="s-cameras">${btn('angles','','Camera','only41','Góc nhìn và chuyển động')}${btn('tour','','Clapperboard','','Xem một ngày')}${btn('town','','Route','','Dạo phố')}${btn('camera','',inside?'Camera':'House','',''+(inside?'Về khoảnh khắc này':'Xem nhà'))}
  ${btn('pause','',paused?'Play':'Pause','',paused?'Chạy chuyển động':'Dừng chuyển động')}</div>`
}
export function controls(t:Tree){
  const s=now(t)
  return `<div class="s-dock">
    ${btn('tree',dateAt(t.l.bio,s.n),'CalendarDays','s-date')}
    ${btn('continue','Tự chọn','Play','primary','Để nhân vật tự chọn')}${btn('skip','<span>Tua nhanh</span>','FastForward','tool','Tua nhanh')}</div>`
}
const symbols:Partial<Record<Move,Icon>>={team:'Users',work:'BriefcaseBusiness',relax:'Coffee',study:'BookOpen',
  normal:'Sun',build:'Laptop',launch:'Sparkles',hobby:'Flower2',date:'Heart',meet0:'Heart',accept:'BriefcaseBusiness',
  pathA:'Route',pathB:'GitBranch',move:'House',exchange:'Route'}
export function preview(p:Bio,s:Month,m:Move){
  const next=advance(p,s,m)
  if((next.oneTime??0)>0&&next.beforePay!<0)return 'Thiếu '+amount(-next.beforePay!)+' trước kỳ lương'
  const diff=next.cash-s.cash
  const affected=next.ties.findIndex((v,i)=>v.visits>s.ties[i].visits)
  const contact=affected>=0?'Gắn bó '+signed(next.ties[affected].bond-s.ties[affected].bond):''
  if(next.unemployed===next.n||next.news.some(line=>line.startsWith('Khách hủy')||line.startsWith('Một khách hàng')))return 'Thu nhập có thể thay đổi theo thị trường'
  if(m==='launch'||m==='retry')return 'Có thể thành công hoặc phải thử lại'
  const changes=[(diff>0?'+':'')+amount(diff),
    next.mind.stress>s.mind.stress?'Áp lực '+signed(next.mind.stress-s.mind.stress):'Năng lượng '+signed(next.mind.energy-s.mind.energy)]
  if(contact)changes.unshift(contact)
  if(next.cash<0)changes[changes.length-1]='Còn thiếu '+amount(-next.cash)
  return changes.join(' · ').replace(/ ([-+]\d+)/g,' $1')
}
export function dashboard(t:Tree){
  const s=now(t),p=t.l.bio
  const prev=s.n?t.nodes[t.l.steps[t.l.at-1].parent]:s
  const event=encounter(p,s)
  const fact=s.achievements[0]||s.reasons.find(v=>v.startsWith('Số dư âm'))||''
  const last=s.reply?esc(p.people[s.contact])+' '+esc(s.reply):esc(fact||s.reasons[0])
  const directions=t.children[t.l.at].length
  const initial=!s.n&&!s.custom
  const parent=t.l.steps[t.l.at-1]?.parent
  const branched=parent!==undefined&&t.children[parent].length>1
  const path=new Set(t.ancestry(t.l.at))
  const pending=t.l.goals.find(g=>path.has(g.at)&&!g.done&&g.result!==3&&g.created&&Date.now()-g.created>=604800000)
  return `${pending?btn('review:'+pending.at,'Nhìn lại việc tuần trước','CalendarCheck','v-week'):''}
  ${s.n?'<div class="fork41">'+btn('prev','Thử hướng khác','Undo2','textlink','Lùi 1 tháng để thử hướng khác')+
    (branched?btn('compareNow','So hai cuộc đời','ArrowLeftRight','primary'):btn('weekly','Việc tuần này','CalendarCheck','textlink'))+'</div>':''}
  <div class="s-stats">
    ${btn('mind','<span><small>Năng lượng</small>'+s.mind.energy+change(s.mind.energy-prev.mind.energy)+'</span>','Zap')}
    ${btn('mind','<span><small>Áp lực</small>'+s.mind.stress+change(s.mind.stress-prev.mind.stress)+'</span>','Heart')}
    ${btn('mind','<span><small>'+(s.cash<0?'Còn thiếu':'Số dư')+'</small>'+amount(Math.abs(s.cash))+'</span>','Wallet',s.cash<0?'debt':'')}
  </div>
  ${s.n?`<button data-go="mind" class="s-recap"><span><strong>${esc(s.story)}</strong>
    <small>${last}</small>${s.news.length?'<small>'+esc(s.news[0])+'</small>':''}</span>${icon('ChevronRight')}</button>`:''}
  <div class="s-chapter" aria-live="polite">
    
    <h1>${esc(event.title)}</h1>
    ${!s.n&&s.custom&&equivalent(p)?'<p class="v-summary">Hai hướng đang dùng cùng giả định. '+btn('clone','Chỉnh điều kiện','Pencil','textlink')+'</p>':''}
    <p>${esc(event.body)}</p>
    <div class="s-hint">${directions?'Nhánh cũ vẫn còn · Thử một lựa chọn khác':initial?'Thử với Minh · Có thể quay lại để chọn khác':'Chọn một việc cho tháng tới'}</div>
    <div class="s-options">${event.choices.map(m=>btn('act:'+m,
      '<i>'+icon(symbols[m]??'MessageCircle',21)+'</i><span>'+esc(label(p,m))+(t.children[t.l.at].some(id=>t.nodes[id].last===m&&!t.l.steps[id-1].revision)?' · Đã thử':'')+'<small>'+esc(preview(p,s,m))+'</small></span>'+icon('ChevronRight'),undefined,'s-choice')).join('')}</div>
    <div class="v-tools">${btn('more','Việc khác','Plus','textlink')}${btn('predict','Thử 200 lần','Shuffle','textlink')}</div>
  </div>
  ${s.n&&!branched?'':btn('weekly','Chọn việc làm thật tuần này','CalendarCheck','v-week')}
  <div class="smallTools41">${btn('skip','Tua nhanh','FastForward','textlink')}${btn('continue','Tự chọn','Play','textlink')}</div>`
}
export function emotions(t:Tree){
  const s=now(t),p=t.l.bio
  const prev=s.n?t.nodes[t.l.steps[t.l.at-1].parent]:s
  const meters=Object.entries(mindNames).map(([key,name])=>{
    const k=key as keyof typeof s.mind,v=s.mind[k]
    return '<div class="s-meter"><strong>'+name+'</strong><span>'+v+' / 100 · '+signed(v-prev.mind[k])+'</span><progress class="'+k+'" max="100" value="'+v+'"></progress></div>'
  }).join('')
  return `<p>${esc(p.name)} · ${styles[p.personality]} · Ưu tiên ${values[s.contract&&schedule(s.contract,s.n-(s.origin??0)).active?s.contract.priority??p.priority:p.priority].toLowerCase()}</p>
  <div class="s-actions">${btn('weekly','Việc tuần này','CalendarCheck')}${btn('menu','Bản lưu','Folder')}${btn('revise','Thử giả định mới','GitBranch')}</div>
  <div class="v-thought">“${esc(s.inner.voice)}”</div>
  ${s.n?'<p>'+esc(s.reasons[0])+'</p>'+btn('node:'+t.l.at,'Xem nguồn ký ức','History','textlink'):''}
  ${s.inner.setbacks>=2?btn('more','Thử lại hoặc nghỉ một tháng','Coffee'):''}
  ${s.streak>=3?btn('revise','Xem lại ưu tiên của mình','Target'):''}
  <small>Điểm giả lập theo lựa chọn của bạn. Áp lực càng thấp càng dễ tập trung.</small>
  ${meters}
  <details><summary>Thói quen và nỗi lo</summary>
    <p>${esc(p.worry)} · ${responses[p.response]}</p>
    ${Object.entries(innerNames).map(([key,name])=>{
      const k=key as keyof typeof innerNames
      return '<div class="s-meter"><strong>'+name+'</strong><span>'+s.inner[k]+change(s.inner[k]-prev.inner[k])+'</span><progress max="100" value="'+s.inner[k]+'"></progress></div>'
    }).join('')}
    <p>${s.inner.series} tháng luyện liên tục · ${s.inner.setbacks} lần vấp ngã</p>
    ${btn('act:reflect','Viết nhật ký tháng tới','NotebookPen','outline')}</details>
  ${s.news.length?'<h3>Tin tháng này</h3>'+s.news.map(v=>'<p>'+esc(v)+'</p>').join(''):''}
  <h3>Khả năng tập trung tháng sau</h3>
  <p>Với năng lượng, động lực và áp lực hiện tại, nhân vật có thể thực hiện khoảng ${Math.round(focus(s.mind,s.inner)*100)}% thời gian luyện tập dự định.</p>
  ${s.n?'<h3>Điều gì đã xảy ra?</h3><ul>'+s.reasons.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul>':''}
  <div class="s-box"><strong>${esc(p.goal)} · ${rank(s.skill)}</strong>
  <p>${s.graduate?'Đã tốt nghiệp<br>':s.role===0||s.role===4?s.studied+' tháng học đạt từ 24 giờ luyện<br>':''}${s.practice} giờ luyện tháng này · ${s.skill} điểm kỹ năng tích lũy<br>${s.project} tháng xây dự án · ${s.completed} lần ra mắt thành công</p>
  Thu ${money(s.earned*1000)} · Chi ${money(s.spent*1000)}<br>Số dư ${money(s.cash*1000)}</div>
  <details><summary>Cách mô phỏng</summary>
  <p>Đây là quy ước trò chơi để thử lựa chọn. Điểm tâm lý giả lập, chưa được kiểm chứng trên người thật. Áp lực càng thấp càng nhẹ. Các chỉ số còn lại tăng khi trạng thái thuận lợi.</p>
  <p>Tốt nghiệp mở sau 24 tháng học đạt ít nhất 24 giờ luyện mỗi tháng và 900 điểm kỹ năng. Sau khi đủ điều kiện, ứng dụng nhắc lại mỗi năm.</p>
  <p>Mức nền (%) = 54 + 0,4 × năng lượng + 0,4 × động lực − 0,3 × áp lực. Mỗi điểm kỷ luật và tự tin so với 60 cộng 0,2. Mỗi điểm trì hoãn so với 15 trừ 0,3. Phần sợ hãi vượt 35 trừ 0,2 mỗi điểm, tiếc nuối trừ 0,1 mỗi điểm. Giới hạn 32–100%. Một tháng tính 4 tuần. Mỗi giờ luyện cho một điểm kỹ năng, làm cùng bạn được tăng 12%, căn hộ mới tăng 10%.</p>
  <p>Áp lực chịu ảnh hưởng từ lịch trên 36 giờ/tuần, giấc ngủ, biến cố, thiếu tiền và hỗ trợ. Hài lòng phụ thuộc cả ưu tiên cá nhân lẫn kết nối gần đây. Hài lòng lại ảnh hưởng động lực tháng sau.</p>
  <p>Lương cơ bản ${money(p.salary*1000)}, chi cơ bản ${money(p.bills*1000)}/tháng. Sinh viên nhận 40% lương, du học 25%, tạm nghỉ 0%. Kinh doanh từ 36% đến 151% theo kỹ năng. Số dư âm là phần còn thiếu, được chuyển tiếp, không tính lãi.</p></details>
  ${btn('clone','Đổi giả định trong đời mới','Pencil','outline')}`
}
export function people(t:Tree){
  const p=t.l.bio,s=now(t),event=encounter(p,s)
  return `<p>Mỗi người có dự định riêng. Chọn gặp mặt, gọi điện hoặc lắng nghe trong tháng tới.</p>
  ${s.childAt>=0?'<p>Con · '+Math.floor((s.n-s.childAt+(s.childOffset??0))/12)+' tuổi</p>':''}
  ${s.ties.map((v,i)=>{
    if(!v.known)return ''
    const free=event.who===i||available(i,s.n)
    const away=s.contract?.away&&schedule(s.contract,s.n+1-(s.origin??0)).active
    const call=phoneOnly(v,i,s.n,event.who,s.role===4&&i!==4||!!away&&(i===0||i===3))
    return `<div class="s-person"><div class="s-row"><strong>${esc(p.people[i])} · ${i===3&&s.married?'Bạn đời':relatives[i]}</strong><small>${closeness(v.bond)} · ${v.bond}/100</small></div>
    <progress value="${v.bond}" max="100"></progress>
    <small>${characters[i].nature} · ${characters[i].dream}</small>
    <small>${wishes[i]} · ${v.awayUntil>s.n?'Ở xa đến '+dateAt(p,v.awayUntil):v.missed>=2?'Cần thời gian sau nhiều lần lỡ hẹn':free?schedules[i]:busyReasons[i]}</small>
    <p>${esc(v.news||v.memory)}${v.visits&&!v.news?' · '+(s.n===v.last?'Tháng này':(s.n-v.last)+' tháng trước'):''}</p>
    ${btn('act:meet'+i,call?'Gọi điện':'Hẹn gặp',call?'MessageCircle':'Coffee','outline')}
    ${btn('act:listen'+i,'Lắng nghe','Heart','textlink')}
    ${v.conflict>0?btn('act:repair'+i,'Làm lành','MessageCircle','textlink'):''}
    <details><summary>Ký ức và dự định</summary>
    <small>${v.age} tuổi · Tin tưởng ${v.trust} · Yêu quý ${v.affection} · Tôn trọng ${v.respect} · Mâu thuẫn ${v.conflict}</small>
    <p>${characters[i].dream} · ${v.progress}%</p>
    ${v.milestones.map(item=>btn('node:'+t.ancestry(t.l.at)[item.month],dateAt(p,item.month)+' · '+esc(item.line),'History','textlink')).join('')}
    ${v.memories.slice().reverse().map(item=>'<p>'+dateAt(p,item.month)+' · '+esc(item.line)+'</p>').join('')||'<p>'+esc(v.memory)+'</p>'}</details>
    ${i===3&&ageAt(p,s.n)>=18&&v.trust>=70&&v.conflict<30?(!s.married?btn('act:promise','Kết hôn'):s.childAt<0?btn('family','Cùng nuôi con'):''):''}
    ${i===3?btn('confirmSplit','Chia tay',undefined,'textlink'):''}</div>`
  }).join('')}
  ${!s.ties[3].known?btn('act:date','Thử hẹn hò với '+esc(p.people[3]),'Heart'):''}
  ${!s.ties[4].known?btn('act:meet4','Làm quen với '+esc(p.people[4]),'Users'):''}
  <small>Độ gắn bó có thể giảm khi bạn bỏ lỡ lời mời hoặc ít liên lạc nhiều tháng. Nhân vật và lịch rảnh được mô phỏng.</small>`
}
export function alternatives(t:Tree){
  const s=now(t),p=t.l.bio
  const group=(title:string,moves:Move[])=>'<h3>'+title+'</h3><div class="s-grid">'+moves.map(m=>btn('act:'+m,esc(label(p,m)))).join('')+'</div>'
  return `<p>Mỗi lựa chọn đi tiếp một tháng. Bạn luôn có thể lùi lại.</p>
  ${p.rules&&encounter(p,s).who>=0?group('Trả lời lời mời',['decline']):''}
  ${group('Dành thời gian cho mình',['relax','reflect',...(s.childAt>=0?['parent' as const]:[]),'hobby','study','build','team',...(s.project?['launch' as const]:[]),'normal','work'])}
  ${btn('people','Gặp một người','Users','textlink')}
  ${group('Đổi hướng',(['college','job','startup','leave','travel'] as Move[]).filter((_,i)=>i!==s.role))}
  ${ageAt(p,s.n)>=55&&!s.retired?btn('act:retire','Nghỉ hưu · 35% lương cơ bản','Coffee','textlink'):''}
  <small>Du học tốn 8 triệu ban đầu và thêm 2 triệu/tháng. Tự kinh doanh cần 2 triệu ban đầu.</small>
  ${group('Thử biến cố',[...(!s.home?['move' as const]:[]),'loss','surprise',...(s.project?['win' as const]:[])])}
  <small>Chuyển nhà mất 6 triệu và thêm 1 triệu/tháng. Phát sinh chi 2 triệu. Dự án được đón nhận mang về 5 triệu.</small>`
}
export const fast=`<p>Ứng dụng sẽ chọn thay bạn. Mỗi tháng đều được lưu trên cây.</p>
  ${select('strategy','Ưu tiên',['Tự cân bằng','Nhận thêm việc','Học tập','Dự án riêng','Giữ nhịp hiện tại'])}
  ${check('stop','Dừng trước quyết định lớn tiếp theo',true)}
  <div class="s-actions">${[3,12,120].map((n,i)=>btn('fast:'+n,['3 tháng','1 năm','10 năm'][i],'FastForward')).join('')}</div>`
export function menu(lives:Life[],current:number){
  return `<p>Bản lưu trên trình duyệt này</p>
  <div class="s-options">${lives.map((l,i)=>btn('open:'+i,esc(l.bio.name)+' · '+dateAt(l.bio,nowAt(l))+(l.custom?'':' · Mẫu'),i===current?'Check':'Folder',i===current?'chosen':'')).join('')}</div>
  <div class="s-actions">${btn('new','Tạo cuộc đời','Plus','primary')}${btn('download','Tải bản sao','Download')}${btn('import','Nhập lại','Folder')}</div>
  <input id="loadLife" hidden type="file" accept=".json">
  <small>Bản sao chứa các cuộc đời của bạn. Nhập lại sẽ thêm cuộc đời đang chọn trong tệp.</small>
  ${btn('weekly','Việc thật tuần này','CalendarCheck','textlink')}
  ${btn('demo','Chơi thử với Minh','Sprout','textlink')}${btn('angles','Góc nhìn và âm thanh','Camera','textlink')}
  <h3>Công cụ khác</h3><div class="s-links"><a href="?compare">So hai lịch sống</a><a href="?plan">Lập lịch 8 tuần</a><a href="?advanced">Mô phỏng nâng cao</a></div>`
}
function nowAt(l:Life){
  let depth=0
  for(let i=l.at;i>0;i=l.steps[i-1].parent)depth++
  return depth
}
