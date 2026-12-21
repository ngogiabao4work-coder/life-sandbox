import {check as toggle} from './components.ts'
import {equivalent} from '../domain/conditions.ts'
import {budget,explain} from './assumptions.ts'
import {btn,check,esc,field,money,select,table} from './components.ts'
import {ageAt,dateAt,roles} from '../domain/biography.ts'
import {label,encounter} from '../engine/encounters.ts'
import type {Tree} from '../storage/lifetree.ts'
import {forkLabel,titleAt} from './branches.ts'
import type {Projection} from '../engine/prospects.ts'

export function prediction(t:Tree){
  const p=t.l.bio,s=t.nodes[t.l.at]
  const options=encounter(p,s).choices.map(m=>label(p,m))
  return `<p>Thử hai lựa chọn trong cùng 200 hoàn cảnh giả lập. Từ tháng thứ hai, nhân vật tự cân bằng việc làm, nghỉ ngơi và quan hệ.</p>
  <div class="s-grid">${select('left','Hướng 1',options)}${select('right','Hướng 2',options,1)}</div>
  ${!s.n&&t.l.custom?'<div id="same41" '+(equivalent(p)?'':'hidden')+'><p class="v-summary">Hai hướng đang dùng cùng giả định. Đổi thu nhập, chi phí hoặc lịch trước khi so.</p>'+btn('clone','Sửa giả định','Pencil')+toggle('control','Tôi muốn chạy đối chứng với cùng điều kiện',false)+'</div>':''}
  ${toggle('fixed','Từ tháng thứ hai, giữ nhịp hiện tại thay cho tự cân bằng',false)}
  <div class="s-row">${select('horizon','Khoảng thời gian',['3 tháng','1 năm','5 năm'],1)}
  ${btn('runTrials','Chạy thử','Play','primary')}</div><div id="forecast" aria-live="polite"></div>`
}
export function outcome(result:Projection,horizon:number,t:Tree,actions:Parameters<typeof label>[1][],fixed:boolean){
  const rows:[string,number|string,number|string][]=[]
  const [a,b]=result
  const count=(n:number)=>n+' / 200'
  const span=(v:typeof a.cash)=>money(v.low*1000)+' – '+money(v.high*1000)
  rows.push(['Từng thiếu tiền',count(a.short),count(b.short)],['Từng chịu áp lực cao',count(a.stressed),count(b.stressed)],
    ['Từng thấy cô đơn',count(a.isolated),count(b.isolated)],['Hài lòng cuối kỳ',a.joy.median,b.joy.median],
    ['Điểm kỹ năng tăng',a.skill.median,b.skill.median],['Số dư cuối kỳ',money(a.cash.median*1000),money(b.cash.median*1000)])
  const p=t.l.bio,s=t.nodes[t.l.at]
  const names=actions.map(m=>esc(label(p,m)))
  const first=(v:typeof a)=>v.first===null?'Chưa gặp trong 200 lượt':v.first===0?'Trước kỳ lương đầu':'Sau '+v.first+' tháng'
  return `<p>${dateAt(p,s.n)} · ${horizon} tháng · ${fixed?'Giữ nhịp':'Tự cân bằng'} từ tháng 2</p>
    <p>1 · ${names[0]}<br>2 · ${names[1]}</p>
    <p class="v-summary">Số dư cuối kỳ của hướng 1 cao hơn ở ${a.wins} cặp, bằng ở ${a.equal} cặp và thấp hơn ở ${b.wins} cặp. Trung vị chênh lệch từng cặp (1 − 2) là ${money(a.diff.median*1000)}.</p>
    <p>Khoảng P10–P90 của chênh lệch số dư (1 − 2) · ${span(a.diff)}</p>
    <p>Thiếu tiền sớm nhất trong các lượt<br>1 · ${first(a)}<br>2 · ${first(b)}</p>
    <h3>Sau ${horizon} tháng</h3>${table(['Trong mô phỏng','Hướng 1','Hướng 2'],rows)}
    <small>Ngưỡng áp lực 65, cô đơn 55. Ba hàng cuối dùng trung vị. Tần suất chỉ phản ánh luật trò chơi.</small>
    <small>0 / 200 nghĩa là chưa gặp trong các lượt này. Các điểm và biến cố đều là giả lập.</small>
    ${actions.includes('pathA')&&actions.includes('pathB')?budget(actions[0]==='pathA'?p:{...p,options:p.options?[p.options[1],p.options[0]]:undefined},horizon):''}
    <details><summary>Vì sao? · Xem lại cặp đầu tiên</summary>
    <p>Mốc ${t.l.at} · Hạt giống ${p.seed} · Quy tắc 4.1 · Lương nền ${money(p.salary*1000)}, chi nền ${money(p.bills*1000)}.</p>
    ${result.map((r,i)=>'<h3>'+names[i]+'</h3><p>'+explain((actions[i]==='pathA'?p.options?.[0]:actions[i]==='pathB'?p.options?.[1]:s.contract)??{})+'</p>'+r.example.map(line=>'<small>'+esc(line)+'</small>').join('')).join('')}</details>
    <details><summary>Khoảng số dư và giả định</summary>
    <p>Từ phân vị 10 đến 90 của số dư cuối kỳ</p><p>1 · ${span(a.cash)}<br>2 · ${span(b.cash)}</p>
    <p>Mỗi cặp dùng chung hạt giống. Nghề và hành động có thể dẫn đến biến cố khác nhau. Khi bật biến cố thị trường, từ tháng thứ tư của cuộc đời, rủi ro giả định mỗi tháng là 1,8% mất việc khi đang làm công và 13% hụt đơn khi tự kinh doanh. Mỗi lần chạy lại cùng đầu vào sẽ cho cùng kết quả.</p></details>`
}
export function twins(t:Tree,a:number,b:number){
  const p=t.l.bio,base=t.common(a,b)
  function voice(id:number,other:number){
    const s=t.nodes[id]
    const path=t.ancestry(id).slice(t.nodes[base].n+1)
    const moment=path.findLast(i=>t.nodes[i].achievements.length)
    const closest=s.ties.map((v,i)=>({...v,i})).filter(v=>v.known).sort((x,y)=>y.bond-x.bond)[0]
    const memory=moment!==undefined?t.nodes[moment].achievements[0]:s.story
    return `<div class="v-voice"><small>${dateAt(p,s.n)} · ${ageAt(p,s.n)} tuổi · ${s.retired?'Nghỉ hưu':roles[s.role]}</small>
      <h3>${esc(forkLabel(t,id,other))}</h3><p>“${esc(s.inner.voice)}”</p>
      <small>${esc(memory)} · Gắn bó nhất với ${esc(p.people[closest.i])} (${closest.bond})</small>
      ${s.inner.missed?'<small>Lần lỡ hẹn gần nhất · '+esc(s.inner.missed)+'</small>':''}
      <p>${s.cash>=t.nodes[base].cash?'Có thêm ':'Đã dùng '}${money(Math.abs(s.cash-t.nodes[base].cash)*1000)} so với mốc chung. ${s.inner.missed?'Mình sẽ liên lạc lại chứ?':'Tháng tới mình muốn dành thời gian cho ai?'}</p>
      ${btn('node:'+(moment??id),'Xem ký ức','History','textlink')}
      ${btn('resume:'+id,'Sống tiếp từ đây','Play','textlink')}</div>`
  }
  return `<h1>Gặp một phiên bản khác của mình</h1>
    <p>Hai người từng ở cùng một mốc vào ${dateAt(p,t.nodes[base].n)}.</p>
    ${voice(a,b)}${voice(b,a)}
    <div class="s-actions">${btn('versus','Xem các chỉ số','ArrowLeftRight')}${btn('return','Trở về','Undo2')}</div>`
}
export function weekly(t:Tree){
  const {l,nodes}=t,p=l.bio,s=nodes[l.at]
  const existing=l.goals.find(g=>g.at===l.at)
  const suggestion=p.source?.includes('chuyển')?'Lấy hai báo giá thuê nhà và hỏi thời gian đi làm thực tế':s.last==='team'?'Tối thứ Bảy phác thảo cùng '+p.people[1]+' trong 30 phút':s.mind.stress>=65?'Dành 30 phút nghỉ trọn vẹn tối thứ Sáu':
    s.contact>=0&&s.ties[s.contact].known?'Gọi cho '+p.people[s.contact]+' vào tối thứ Bảy, dành 15 phút để lắng nghe':
      'Dành 30 phút vào sáng Chủ nhật cho mục tiêu “'+p.goal+'”'
  const previous=l.goals.filter(g=>g.at!==l.at).reverse()
  return `<p>Chọn một việc vừa sức. Sau khi thử, quay lại đây để ghi điều thực sự xảy ra.</p>
    <form id="weekGoal">${field('task','Việc em muốn làm tuần này',existing?.task??suggestion,'text','maxlength="160" required')}
    ${field('due','Ngày dự kiến',existing?.due??new Date(Date.now()+6*86400000).toLocaleDateString('sv-SE'),'date','required')}
    ${field('question','Điều muốn kiểm chứng',existing?.question??'Mình có đủ thời gian không?','text','maxlength="160"')}
    ${field('expected','Dự đoán ban đầu',existing?.expected??'','text','maxlength="160" '+(existing?'readonly':''))}
    ${select('result','Tiến độ',['Chưa làm','Một phần','Đã làm','Bỏ qua'],existing?.result??(existing?.done?2:0))}
    ${check('done','Đã làm ngoài đời',existing?.done??false)}
    <label>Trải nghiệm thực tế<textarea name="note" rows="3" maxlength="300">${esc(existing?.note)}</textarea></label>
    <div class="s-actions"><button class="primary">Lưu trên máy</button></div></form>
    <a class="lifeList" href="?plan">Mở lịch bảy ngày</a>
    ${existing?btn('revise','Áp dụng điều vừa học vào nhánh mới','GitBranch'):''}
    ${previous.length?'<h3>Những việc đã chọn</h3>'+previous.map(g=>btn('resume:'+g.at,'<span>'+esc(g.task)+'<small>'+dateAt(p,nodes[g.at].n)+' · '+esc(titleAt(t,g.at))+'</small></span>',g.done?'CheckCircle2':'CalendarDays','s-turn')).join(''):''}`
}
