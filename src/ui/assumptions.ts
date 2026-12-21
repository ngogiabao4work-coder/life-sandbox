import {field,check,checked,num,val,select,money,esc} from './components.ts'
import {values,type Bio} from '../domain/biography.ts'
import {terms,crossover,equivalent,fixedBudget,type Terms} from '../domain/conditions.ts'

const labels={
  income:'Thu thực nhận/tháng',costs:'Chi cơ bản/tháng gồm nhà ở',fee:'Phí một lần',
  deposit:'Cọc',refund:'Tháng nhận lại cọc',commute:'Phút mỗi chuyến',
  trips:'Số chuyến/tuần',meetings:'Buổi liên hệ/tháng',start:'Áp dụng từ tháng',end:'Đến hết tháng',
  practice:'Phút luyện mỗi tuần'
}
type Key=keyof typeof labels
const keys=Object.keys(labels) as Key[]
const cash=(key:Key)=>['income','costs','fee','deposit'].includes(key)
export function termsFields(prefix:string,c:Terms={},revision=false){
  const input=(key:Key)=>{
    const initial=c[key]
    const unit=cash(key)?' (triệu ₫)':''
    const example=key==='start'?'1':key==='trips'?'10':key==='end'?'Tiếp tục':'Theo hồ sơ'
    return field(prefix+key,labels[key]+unit,initial===undefined?'':initial/(cash(key)?1000:1),'number',
      'min="0" placeholder="'+example+'" inputmode="decimal"')
  }
  return '<div class="s-grid figures41">'+keys.slice(0,3).map(input).join('')+'</div>'+
    '<details><summary>Cọc, lịch đi lại và gia đình</summary><div class="s-grid">'+
    keys.slice(3).map(input).join('')+'</div>'+
    check(prefix+'away','Sống xa gia đình và bạn đời',!!c.away)+
    (revision?select(prefix+'priority','Ưu tiên mới',['Giữ ưu tiên hiện tại',...values],(c.priority??-1)+1):'')+
    '</details>'+check(prefix+'fixed','Tắt biến cố thị trường',!!c.fixed)
}
export function readTerms(prefix:string,revision=false){
  const input:Record<string,number|boolean>={}
  for(const key of keys){
    if(!val(prefix+key).trim())continue
    const raw=num(prefix+key)*(cash(key)?1000:1)
    if(Math.abs(raw-Math.round(raw))>1e-6)throw Error('Kiểm tra đơn vị của '+labels[key]+'. Tiền làm tròn đến nghìn đồng.')
    input[key]=Math.round(raw)
  }
  if(checked(prefix+'away'))input.away=true
  if(checked(prefix+'fixed'))input.fixed=true
  if(revision&&num(prefix+'priority'))input.priority=num(prefix+'priority')-1
  const result=terms.safeParse(input)
  if(!result.success){
    const key=result.error.issues[0].path[0] as Key
    throw Error(key?'Kiểm tra “'+labels[key]+'”. Tháng từ 1, phút mỗi chuyến tối đa 240, số chuyến tối đa 14.':result.error.issues[0].message)
  }
  return result.data
}
export function explain(c:Terms){
  return keys.filter(k=>c[k]!==undefined).map(k=>labels[k]+' '+(cash(k)?money(c[k]!*1000):c[k])).concat(
    c.away?['Xa gia đình']:[],c.fixed?['Tắt biến cố thị trường']:[]).join(' · ')||'Theo hồ sơ chung'
}
export function assumptions(p:Bio){
  return '<p id="equalDraft" class="v-summary" '+(equivalent(p)?'':'hidden')+'>Hai hướng đang dùng cùng giả định. Tên địa điểm không tự đổi chi phí. Điều gì sẽ khác khi bạn chuyển hướng?</p>'+
    p.alternatives.map((name,i)=>'<details><summary id="terms'+i+'">'+esc(name)+'</summary>'+termsFields('opt'+i,p.options?.[i])+'</details>').join('')+
    '<small>Để trống nếu chưa biết. Khi đó dùng hồ sơ chung, không thu thêm phí. Nhập 0 nếu chắc chắn bằng 0. Khoản thu riêng thay thu cơ bản và việc thêm. Chi riêng chưa gồm các sự kiện và nuôi con. Lịch mẫu tính 10 chuyến/tuần và 4 tuần/tháng. Tháng 1 là tháng đầu sau quyết định. Tên thành phố và khoảng cách thực tế không tự đổi lịch hay chi phí.</small>'
}
export function budget(p:Bio,horizon:number){
  if(!p.options||!p.routes.every(r=>r===1))return ''
  const [a,b]=p.options.map(c=>fixedBudget(p.savings,c,horizon))
  if(!a||!b)return ''
  const {equal,ahead,needed}=crossover(a,b,p.options[1].costs!,horizon)
  const at=(value:number|null)=>value===null?'không có':value===0?'ngay từ đầu':'tháng '+value
  return '<details><summary>Tính ngược với thu chi cố định</summary>'+
    '<p>Chỉ xét thu, chi, phí và cọc đã nhập, trước các biến cố hay phụ phí. Dư sau khi trả trước lần lượt '+money(a.initial*1000)+' và '+money(b.initial*1000)+'.</p>'+
    '<p>Sau '+horizon+' tháng, hướng 1 còn '+money(a.final*1000)+', hướng 2 còn '+money(b.final*1000)+'.</p><p>Bằng nhau: '+at(equal)+'. Hướng 2 vượt lần đầu: '+at(ahead)+'.</p><p>Để hướng 2 ít nhất bằng hướng 1 sau '+horizon+' tháng, cần thu tối thiểu '+money(needed*1000)+'/tháng ở hướng 2.</p></details>'
}
