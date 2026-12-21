import {btn,field,form,check,table,select,esc,delta} from './components.ts'
import {hours,stamp} from '../domain/calendar.ts'
import {type Branch} from '../engine/branches.ts'
import {breakEven,project,inverseBudget,type Budget} from '../engine/cashflow.ts'
import {result,coverage,type Session,type Commitment} from '../engine/feedback.ts'
import {labels} from '../adapters/export.ts'
import {schedule,type Plan} from '../engine/schedule.ts'
import type {Experiment,experiment} from '../engine/monteCarlo.ts'

type Money=(x:number)=>string
export const budgetNames:Record<keyof Budget,string>={
  start:'Số dư đầu kỳ',months:'Số tháng (1–240)',salary:'Lương / tháng nếu đi làm ngay',expense:'Chi khác / tháng',
  rent:'Thuê / tháng',tuition:'Học phí một lần',study:'Số tháng học',lag:'Số tháng tìm việc',
  after:'Lương / tháng sau chờ',move:'Chuyển nhà một lần',deposit:'Đặt cọc',refund:'Tháng hoàn cọc (0 nếu chưa rõ)',
  travel:'Đi lại (phút / ngày làm)'
}
export function finances(b:Branch,base:Branch,cash:Money){
  const r=schedule(b.p),a=b.budget,alt=project(r,a),ref=project(schedule(base.p),{...base.budget,months:a.months})
  const {delta:diff,month,positive}=breakEven(ref.totals,alt.totals)
  const max=Math.max(1,...diff.map(Math.abs))
  const saved=5*(base.budget.travel-a.travel)
  const inverse=inverseBudget(r,schedule(base.p),a,base.budget)
  const cutoff=a.study+a.lag?inverse.requiredPay:null
  return `<strong>${esc(b.name)} · ${a.months} tháng</strong>
    <p>Cuối kỳ ${cash(alt.balance)} · đáy ${cash(alt.low)}. ${alt.first?'Âm lần đầu '+stamp(alt.first,b.p.zone,'date'):'Không âm trong kỳ'}.</p>
    ${inverse.extraCash?'<p class="state warn">Để tránh âm ở mọi mốc, cần thêm '+cash(inverse.extraCash)+' ngay đầu kỳ.</p>':''}
    <small>Giả định danh nghĩa. Thu chi định kỳ cuối tháng, tính trọn tháng đầu. Ca chỉ trong lịch đã xếp.</small>
    ${btn('liquidity','Tìm ít ca nhất để tránh âm','Target','wide outline')}
    ${base===b?'<p>Đây là mốc gốc. Chọn nhánh khác để xem hòa vốn.</p>':`
      <h3>Chênh so với ${esc(base.name)}</h3>
      <p>${delta(diff.at(-1)!,cash)} · ${month?'lần đầu ngang hoặc hơn vào tháng '+month:'chưa hòa vốn trong kỳ'}${positive?' · lần đầu cao hơn ở tháng '+positive:''}.</p>
      ${a.move||a.rent?'<p>Để ngang lịch gốc sau '+a.months+' tháng, '+(inverse.maxRent<0?'miễn tiền thuê vẫn chưa đủ.':'tiền thuê tối đa '+cash(inverse.maxRent)+' mỗi tháng.')+'</p>':''}
      ${saved?'<p>Chênh thời gian rảnh mỗi tuần 5 ngày · '+delta(saved,hours)+'. Cập nhật giờ rảnh nếu dùng được.</p>':''}
      ${cutoff!==null?'<p>Lương sau chờ để ngang cuối kỳ từ '+cash(Math.max(0,cutoff))+' mỗi tháng. Lương gốc trong thời gian chờ '+cash(ref.rows.filter(x=>x.label==='Lương'&&x.at<=ref.ends[a.study+a.lag-1]).reduce((sum,x)=>sum+x.value,0))+'.</p>':''}
      <div class="chart">${diff.map((v,i)=>`<button data-go="month:${i}" title="Tháng ${i+1} · ${cash(v)}" class="${v<0?'neg':''}" style="height:${Math.abs(v)*100/max}%"></button>`).join('')}</div>
      <small>Độ lớn chênh lệch theo tháng · cam thấp hơn, xanh cao hơn.</small>`}
    <div class="row">${[1,3,5,10,15,20].map(y=>btn('years:'+y,y+' năm')).join('')}</div>
    <details id="breakdown"><summary>Số dư từng tháng</summary>${table(['Tháng','Gốc','Nhánh này','Chênh'],diff.map((v,i)=>['<span id="m'+i+'">'+(i+1)+'</span>',cash(ref.totals[i]),cash(alt.totals[i]),cash(v)]))}</details>
    <details><summary>Sổ thu chi</summary>${table(['Ngày','Khoản','Giá trị','Còn'],alt.rows.map(t=>[stamp(t.at,b.p.zone,'date'),esc(t.label),cash(t.value),cash(t.balance)]))}</details>
    <h3>Thử biên thu nhập</h3>
    ${form('ranges','<div class="grid">'+field('lower','Thấp (₫)',Math.floor((a.study+a.lag?a.after:a.salary)*.8))+field('higher','Cao (₫)',Math.ceil((a.study+a.lag?a.after:a.salary)*1.2))+'</div><small>Biên gợi ý ±20%, không gán xác suất. Các khoản khác theo nhánh đang xem.</small>','So ba mức lương')}
    <h3>Giả định dòng tiền · nhập đồng</h3>
    ${form('budget','<div class="grid">'+(Object.keys(a) as (keyof Budget)[]).map(key=>field(key,budgetNames[key],a[key])).join('')+'</div>','Xem trên nhánh mới')}
    ${btn('review','Chọn việc tuần này','NotebookPen','wide')}`
}
export function riskForm(r:Plan,list:Branch[]){
  return `<p>${list.map(b=>esc(b.name)).join(' · ')}</p>
    <h3>Năm tình huống đồng trọng số</h3>
    <p>Giữ lịch 4 lần, mất sáng thứ Bảy tuần ${Math.min(r.p.weeks,3)} một lần. Chỉ dời bài vào giờ trống.</p>
    ${btn('five','Duyệt đủ 5 tình huống','Shuffle','wide primary')}
    ${btn('repair','Cho phép xếp lại ca khi biết tin','RotateCcw','wide')}
    <h3>Monte Carlo ghép cặp</h3>
    ${form('risk',`<div class="grid">${select('count','Số lượt',['500','2.000','10.000','20.000'],1)}${field('seed','Seed',r.p.seed)}
      ${field('prob','Xác suất giả định (%)',20)}${field('cost','Chi nếu xảy ra (₫)',0)}
      ${field('lost','Mất bao nhiêu phút',240)}${field('delay','Chậm trả (ngày)',0)}</div>
      ${check('repair','Tính lại ca kể từ khi biết tin')}${check('long','So số dư danh nghĩa sau 15 năm')}
      ${field('variation','Biên lương năm ±% khi thử 15 năm',10)}
      <small>Giả định mỗi năm rút độc lập một mức đều trong hai biên quanh lương cơ sở. Dùng chung tỷ lệ cho các nhánh. Không cộng dồn tỷ lệ qua năm.</small>
      <small>Biến cố Bernoulli chung tối đa một lần, biết đầu tuần, tác động từ 08:00 thứ Bảy. Tiền, giờ mất và chậm thu cùng xảy ra. Dùng lịch gốc để thử trước biến cố.</small>`,'Chạy mô phỏng')}`
}
export function report(data:ReturnType<typeof experiment>,params:Experiment,names:string[],cash:Money){
  const n=params.count
  const pct=(v:number)=>(v*100).toFixed(1)+'%'
  return `<p>Trong các lượt mô phỏng với giả định đã chọn, ${n===5?'duyệt đủ 5 trường hợp':n+' lượt · seed '+params.seed+' · xác suất '+pct(params.prob)}. ${params.repair?'Được xếp lại ca.':'Giữ ca.'}</p>
    <small>Tiền hiển thị là ${params.horizon?'số dư sau 15 năm':'thu trong kỳ trừ chi phí biến cố'}. Mục tiêu thu xét riêng tiền ca đã nhận.</small>
    ${params.horizon?'<p>Biên lương năm ±'+((params.variation??0)*100).toFixed(1)+'%. Đạt cả ba xét trong lịch ngắn hạn.</p>':''}
    ${data.rows.map((x,i)=>`<div class="card"><strong>${esc(names[i])}</strong>
      <p>Đủ bài ${x.done}/${n} · đủ dự phòng và bài ${x.safe}/${n}<br>Đủ thu ${x.paid}/${n} · đạt cả ba ${x.valid}/${n}.</p>
      <small>${n===5?'Trọng số do người thử đặt.':'Wilson 95% cho tỷ lệ đạt cả ba · '+x.range.map(pct).join(' – ')+'. Chỉ phản ánh sai số lấy mẫu.'}</small>
      <p>P10 / trung vị / P90<br>${[x.cash.p10,x.cash.median,x.cash.p90].map(cash).join(' / ')}</p>
      ${params.horizon?'<div class="row">'+btn('path:'+i+':'+x.poorest,'Sổ năm của lượt ít tiền nhất')+btn('path:'+i+':'+x.middle,'Lượt trung vị')+'</div>':''}
      <p>Dư thấp nhất ${hours(x.spare.min)} · khi có biến cố thu ${cash(data.shock[i].income)}.</p>
      <div class="row">${btn('trial:'+i+':'+x.worst,'Ít giờ nhất')}${btn('trial:'+i+':'+x.middle,'Gần trung vị')}${btn('trial:'+i+':hit','Biến cố')}</div>
      ${n===5?'<div class="row">'+data.outcomes.map((_,j)=>btn('trial:'+i+':'+j,'#'+(j+1))).join('')+'</div>':''}</div>`).join('')}
    ${data.pairs.map(x=>`<p>${esc(names[x.j])} so với ${esc(names[x.k])} · tiền hơn / hòa / kém ${x.cash.win} / ${x.cash.tie} / ${x.cash.loss}. Chênh trung vị ${cash(x.cash.median)}.</p>
      <small>Chênh đạt cả ba ${pct(x.success.mean)}${n===5?'':' · khoảng 95% ghép cặp xấp xỉ '+x.success.interval.map(pct).join(' đến ')+
        (x.success.interval[0]<=0&&x.success.interval[1]>=0?' · chưa phân biệt được':'')}</small>`).join('')}
    <small>Gói tái hiện có lịch, số tiền và giả định. Tên mục tiêu được thay thế.</small>
    ${btn('reproduce','Xuất gói tái hiện','Download','wide')}${btn('risk','Thử lại','Shuffle','wide')}`
}
export function cardView(r:Plan,c:Commitment,cash:Money,logs:Session[],locked:boolean){
  const z=r.p.zone,actual=result(c),last=c.reviews.at(-1)
  const scheduleRows=c.tasks.map(t=>{
    const title=t.kind==='study'?esc(r.p.title):labels[t.kind]
    const range=stamp(t.a,z)+' – '+stamp(t.b,z,'time')
    return '<div class="sessionRow">'+btn('jump:'+t.a,'<i class="'+t.kind+'"></i><span><b>'+title+'</b><small>'+range+'</small></span>',undefined,'session')+
      '<small>'+hours(t.b-t.a)+'</small></div>'
  }).join('')
  return `<h3>Tuần ${c.week+1} · ${stamp(c.a,z,'short')} – ${stamp(c.b-1,z,'date')}</h3>
    <p>${locked?'Đã chốt':'Dự kiến'} ${hours(c.expected)} làm bài · ${cash(c.money)} tiền ca.<br>Xem lại lúc 20:00 Chủ nhật.</p>
    ${!r.valid?'<p class="warn">Cả kỳ còn thiếu điều kiện. Đối chiếu tuần này rồi tìm lịch sửa trước khi cam kết dài hạn.</p>':''}
    ${r.p.product?'<p>Sản phẩm · '+esc(r.p.product)+'</p>':''}
    ${!locked?scheduleRows+form('commit',field('note','Nếu lỡ buổi',c.note,'text','required')+field('stop','Ngưỡng đổi lịch',c.stop,'text','required'),'Chốt thử 7 ngày'):`
      ${btn('ics','Tải lịch tuần này (.ics)','Download','wide outline')}
      <details><summary>Xem ${c.tasks.length} buổi đã chốt và cách xử lý khi lỡ buổi</summary>
        ${scheduleRows}<p>${esc(c.note)} · ${esc(c.stop)}</p>
      </details>
      <h3>Thực tế</h3>
      ${actual?`<div class="state">Dự kiến ${hours(c.expected)} · thực tế ${hours(actual.actual)} · lệch ${delta(actual.delta,hours)} · còn ${hours(actual.left)}</div><small>Giả sử phần trước tuần này theo lịch. ${esc(last?.reason||'Chưa ghi lý do')} · độ phủ ${last?.coverage}%</small>${last?.cash!=null?'<p>Thực nhận '+cash(last.cash)+' · lệch '+delta(last.cash-c.money,cash)+'</p>':''}`:last?'<p>Tuần thiếu dữ liệu</p>':''}
      ${logs.length?'<p>Tín hiệu nhật ký · '+coverage(logs,c)+' phút có ghi nhận. Bạn xác nhận được bao nhiêu giờ làm bài?</p>':''}
      ${form('review','<div class="grid">'+field('actual','Số giờ đã làm bài',actual?actual.actual/60:'')+field('realcash','Tiền đã nhận (₫)',last?.cash)+
        field('coverage','Mức đủ dữ liệu (%)',last?.coverage??100)+field('reason','Lý do thay đổi',last?.reason,'text')+'</div>'+
        '<small>Chưa rõ số giờ thì để trống. Ghi 0 nếu bạn chưa làm buổi nào.</small>',last?'Ghi bản điều chỉnh':'Ghi thực tế')}
      ${actual&&c.week<r.p.weeks-1?'<small>Tính lại dùng tổng giờ đã xác nhận đến mức mục tiêu và khoản thực nhận nếu có. Chênh lệch ghi vào cuối tuần. Các buổi cũ hiển thị theo kế hoạch.</small>'+btn('adapt','Tính lại tuần sau','GitBranch','wide'):''}
      <details><summary>Nhật ký chỉnh sửa (${c.reviews.length})</summary>${c.reviews.map(v=>'<p>'+new Date(v.at).toLocaleString('vi-VN')+' · '+(v.minutes===null?'Thiếu':hours(v.minutes))+' · '+esc(v.reason)+'</p>').join('')}</details>`}
    ${btn('logs','Nhập tín hiệu CSV / JSON','Folder','wide')}`
}
