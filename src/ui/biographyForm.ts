import {equivalent} from '../domain/conditions.ts'
import {assumptions,readTerms} from './assumptions.ts'
import {statuses,statusLabels} from '../domain/biography.ts'
import {bio,roles,relatives,routeNames,styles,values,type Bio} from '../domain/biography.ts'
import {btn,field,select,num,val,esc} from './components.ts'

import {responses} from '../engine/innerLife.ts'

export function introduction(value=''){
  return `<p>Kể ngắn về bạn và hai hướng bạn muốn thử. Dùng tên giả cũng được.</p>
  <div class="preset41">${btn('sample:0','Học hay làm game?')}${btn('sample:1','Chuyển nơi ở')}${btn('sample:2','Chăm gia đình')}</div>
  <label>Câu chuyện của bạn<textarea rows="4" maxlength="500" name="intro" placeholder="Mình 20 tuổi, có 15 triệu tiết kiệm. Mình đang phân vân giữa tiếp tục học và làm game.">${esc(value)}</textarea></label>
  <small>Ứng dụng nhận vài từ khóa tiếng Việt ngay trên máy. Bạn sẽ được sửa các gợi ý.</small>
  <div class="s-actions">${btn('manual','Tự điền')}${btn('parse','Xem gợi ý','ArrowRight','primary')}</div>`
}
export function editor(p:Bio){
  const txt=(key:string,title:string,value:string)=>field(key,title,value,'text','maxlength="48" required')
  const cash=(key:string,title:string,v:number)=>{
    const source=p.options?'Hồ sơ đã lưu':p.inferred?.includes(key as 'salary'|'savings'|'bills')?'Từ lời kể':'Mẫu, hãy kiểm tra'
    return field(key,title+' (triệu ₫)<small data-origin>'+source+'</small>',v/1000,'number','required min="0"')
  }
  return `<form id="createBio"><p>Kiểm tra các gợi ý. Những chi tiết bạn chưa kể dùng mẫu của Minh.</p>
    <p id="bioSummary" class="v-summary">${esc(p.worry)} · ${values[p.priority]} · ${statusLabels[statuses.indexOf(p.status??(p.partner?'dating':'unknown'))]} · ${(p.savings/1000).toLocaleString('vi-VN')} triệu có sẵn</p>
    ${p.source?'<p>“'+esc(p.source)+'”</p>':''}
    ${p.clarify?select('leaveType','Bạn muốn nghỉ theo cách nào?',['Chọn để xác nhận','Nghỉ hẳn, tạm dừng thu nhập','Đổi sang việc khác','Nghỉ phép, giữ thu nhập']):''}
    <div class="s-grid">${txt('name','Tên gọi',p.name)}${field('age','Tuổi',p.age,'number','min="16" max="90" required')}
    ${select('role','Hiện tại',[...roles],p.role)}${txt('goal','Mục tiêu',p.goal)}</div>
    <h3>Hai hướng muốn thử</h3><small>Chọn cách mô phỏng dưới từng hướng. Tên gọi dùng để kể chuyện.</small>
    <div class="s-grid">${[0,1].map(i=>'<div>'+txt('path'+i,'Hướng '+(i+1),p.alternatives[i])+select('route'+i,'Mô phỏng theo',routeNames,p.routes[i])+'</div>').join('')}</div>
    <details><summary>Ngoại hình, sở thích và tính cách</summary><div class="s-grid">
    ${select('coat','Màu áo',['Cam','Xanh biển','Xanh lá','Tím'],p.coat)}
    ${select('hair','Kiểu tóc',['Tóc ngắn','Tóc búi','Tóc xoăn'],p.hair)}
    ${select('skin','Màu da',['Sáng','Rám nắng','Nâu đậm'],p.skin)}
    ${txt('hobby','Sở thích',p.hobby)}
    ${select('personality','Tính cách',styles,p.personality)}${select('priority','Điều quan trọng nhất',values,p.priority)}
    ${select('sensitivity','Nhạy với áp lực',['Ít','Vừa','Nhiều'],p.sensitivity)}${field('sleep','Giờ ngủ mỗi đêm',p.sleep,'number','min="5" max="10" required')}${field('energy','Năng lượng ban đầu / 100',p.energy,'number','min="0" max="100" required')}
    ${field('stress','Áp lực ban đầu / 100',p.stress,'number','min="0" max="100" required')}</div></details>
    <h3>Điều gì sẽ khác?</h3>${assumptions(p)}
    <details><summary>Điều bạn đang lo</summary>
    ${txt('worry','Nỗi lo lớn nhất',p.worry)}
    ${select('response','Khi gặp khó khăn',responses,p.response)}
    <div class="s-grid">${field('confidence','Tự tin / 100',p.confidence,'number','min="0" max="100" required')}
    ${field('discipline','Kỷ luật / 100',p.discipline,'number','min="0" max="100" required')}</div></details>
    ${select('status','Tình trạng quan hệ',statusLabels,statuses.indexOf(p.status??(p.partner?'dating':'unknown')))}
    <details><summary>Những người quanh bạn</summary><div class="s-grid">${p.people.map((name,i)=>txt('who'+i,relatives[i],name)+(i<3?field('bond'+i,'Gắn bó / 100',p.bonds[i],'number','min="0" max="100" required'):'')).join('')}</div>${field('childAge','Tuổi con nếu có',p.childAge??'','number','min="0" max="17"')}${field('careShare','Phần thời gian chăm con của bạn (%)',p.careShare??100,'number','min="0" max="100"')}</details>
    <details><summary>Chỗ ở, công việc và tiền</summary><div class="s-grid">${txt('home','Nơi ở',p.home)}${txt('occupation','Ngành nghề',p.occupation)}
    ${cash('savings','Tiền sẵn có',p.savings)}${cash('salary','Lương cơ bản / tháng',p.salary)}
    ${cash('bills','Chi phí / tháng',p.bills)}</div>
    <small>Thu nhập mẫu khi học bằng 40% lương cơ bản, du học 25%, tự kinh doanh khởi điểm 36%, tạm nghỉ 0%. Đi du học cần 8 triệu và thêm 2 triệu/tháng. Tự kinh doanh cần 2 triệu ban đầu.</small></details>
    <p class="s-note" id="formNote" role="alert"></p>
    <div class="s-actions s-submit">${btn('backIntro','Kể lại')}<button class="primary">Bắt đầu cuộc đời</button></div></form>`
}
export function updateEditor(p:Bio){
  for(const i of [0,1]){
    document.getElementById('terms'+i)!.textContent=val('path'+i)||'Hướng '+(i+1)
  }
  const warning=document.getElementById('equalDraft')!
  warning.hidden=true
  document.getElementById('bioSummary')!.textContent=[
    val('worry'),values[num('priority')],statusLabels[num('status')],val('savings')+' triệu có sẵn'
  ].join(' · ')
  try{warning.hidden=!equivalent(readBio(p))}catch{/* Validate incomplete fields on submit. */}
}
export function readBio(p:Bio){
  const cash=(name:string)=>Math.round(num(name)*1000)
  const status=statuses[num('status')]
  const routes=[num('route0'),num('route1')]
  const options=[readTerms('opt0'),readTerms('opt1')]
  if(p.clarify&&[val('path0'),val('path1')].some(name=>/nghỉ việc|nghỉ làm/iu.test(name))){
    const type=num('leaveType')
    if(!type)throw Error('Chọn hình thức nghỉ việc để xác nhận.')
    routes.forEach((_,i)=>{
      if(/nghỉ việc|nghỉ làm/iu.test(val('path'+i))){
        routes[i]=type===2?1:3
        if(type===3)options[i].income??=cash('salary')
      }
    })
  }
  const result=bio.safeParse({...p,name:val('name'),age:num('age'),role:num('role'),goal:val('goal'),
    alternatives:[val('path0'),val('path1')],routes,options,status,clarify:false,rules:'4.1',
    childAge:val('childAge')===''?undefined:num('childAge'),careShare:num('careShare'),
    coat:num('coat'),hair:num('hair'),skin:num('skin'),hobby:val('hobby'),personality:num('personality'),
    priority:num('priority'),sensitivity:num('sensitivity'),sleep:num('sleep'),
    response:num('response'),worry:val('worry'),confidence:Math.round(num('confidence')),discipline:Math.round(num('discipline')),
    energy:Math.round(num('energy')),stress:Math.round(num('stress')),bonds:p.bonds.map((_,i)=>Math.round(num('bond'+i))),
    people:p.people.map((_,i)=>val('who'+i)),partner:status==='married'||status==='dating',home:val('home'),occupation:val('occupation'),
    savings:cash('savings'),salary:cash('salary'),bills:cash('bills')})
  if(!result.success){
    const key=result.error.issues[0].path[0]
    if(key==='age'||key==='sleep')throw Error('Nhập tuổi tròn từ 16 đến 90 và số giờ ngủ nguyên từ 5 đến 10.')
    if(['salary','bills','savings'].includes(String(key)))throw Error('Giới hạn mỗi khoản tháng là 1.000 triệu, tiền sẵn có 100.000 triệu.')
    throw Error('Kiểm tra các ô còn trống. Mỗi tên hoặc lựa chọn cần từ 1 đến 48 ký tự.')
  }
  return result.data
}
