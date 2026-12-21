import {z} from 'zod'
import {Temporal} from '@js-temporal/polyfill'

export const roles=['Sinh viên','Đi làm','Tự kinh doanh','Nghỉ một thời gian','Du học'] as const
export const values=['Người thân','Phát triển bản thân','Tài chính','Thời gian riêng']
export const styles=['Thích yên tĩnh','Cân bằng','Thích gặp gỡ']
export const relatives=['Gia đình','Bạn thân','Đồng nghiệp','Người yêu','Bạn mới']
import {terms} from './conditions.ts'
export const statuses=['unknown','single','dating','married','separated'] as const
export const statusLabels=['Chưa cung cấp','Độc thân','Đang hẹn hò','Đã kết hôn','Đã chia tay']
const label=z.string().trim().min(1).max(48)
const index=(max:number)=>z.int().min(0).max(max)
export const bio=z.object({
  status:z.enum(statuses).optional(),clarify:z.boolean().optional(),
  options:z.tuple([terms,terms]).optional(),childAge:index(17).optional(),careShare:index(100).optional(),
  inferred:z.array(z.enum(['savings','salary','bills'])).max(3).optional(),
  source:z.string().max(500).optional(),rules:z.literal('4.1').optional(),
  name:label,age:z.int().min(16).max(90),month:z.string().regex(/^\d{4}-(0[1-9]|1[012])$/),
  role:index(4),goal:label,hobby:label,occupation:label,home:label,
  // Values are stored as whole thousands of VND.
  savings:index(100000000),salary:index(1000000),bills:index(1000000),
  personality:index(2),priority:index(3),sensitivity:index(2),sleep:z.int().min(5).max(10),
  response:index(2).default(1),worry:label.default('Sợ chọn sai hướng'),
  confidence:index(100).default(60),discipline:index(100).default(60),
  energy:index(100).default(78),stress:index(100).default(24),
  bonds:z.array(index(100)).length(3).default([72,60,42]),
  coat:index(3),hair:index(2),skin:index(2),partner:z.boolean(),
  people:z.array(label).length(5),seed:index(999999),alternatives:z.tuple([label,label]),
  routes:z.tuple([index(5),index(5)])
})
export type Bio=z.infer<typeof bio>
export function starter():Bio{
  return {rules:'4.1',name:'Minh',age:20,month:Temporal.Now.plainDateISO('Asia/Ho_Chi_Minh').toString().slice(0,7),
    role:0,goal:'Làm game',hobby:'Vẽ tranh',occupation:'Thiết kế',home:'Phòng trọ ven biển',
    savings:15000,salary:9000,bills:4500,personality:1,priority:1,sensitivity:1,sleep:8,
    response:1,worry:'Sợ chọn sai hướng',confidence:60,discipline:60,energy:78,stress:24,bonds:[72,60,42],coat:0,hair:0,skin:0,partner:false,people:['Mẹ','Linh','Khoa','An','Hà'],seed:1789,
    alternatives:['Tiếp tục học','Làm game toàn thời gian'],routes:[0,2]}
}
export function dateAt(p:Bio,n:number){
  const start=Temporal.PlainYearMonth.from(p.month).add({months:n})
  return start.month+'/'+start.year
}
export function ageAt(p:Bio,n:number){return p.age+Math.floor(n/12)}
export function parseLife(text:string,base:Bio){
  const p=structuredClone(base)
  const line=text.trim().replace(/\s+/g,' ')
  p.source=line.slice(0,500)
  p.goal='Chưa xác định'
  p.worry='Chưa cung cấp'
  const positive=line.replace(/(?:không|chưa|chẳng)(?: còn)? (?:muốn|sợ|lo rằng|lo lắng về)[^.,!?]*/giu,'')
  p.clarify=/nghỉ việc|nghỉ làm/iu.test(positive)
  const age=line.replace(/con (?:đã |gần )?\d+ tuổi/giu,'').match(/(\d{1,3})\s*tuổi/iu)
  if(age)p.age=+age[1]
  const name=line.match(/(?:tên (?:là )?|mình là |em là )([\p{L} ]{1,28})(?=,|\.|$)/iu)
  if(name&&!/sinh viên|học sinh|nhân viên/iu.test(name[1]))p.name=name[1].trim()
  const amount=(s:string)=>Math.round(Number(s.replace(',','.'))*1000)
  const cash=line.match(/(?:tiết kiệm|đang có|có|để dành)\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/iu)
    ??line.match(/(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)\s*tiết kiệm/iu)
  const salary=line.match(/(?:lương|thu nhập)(?: tháng| là| khoảng)*\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/iu)
  const bills=line.match(/(?:chi tiêu|chi phí|tốn|tiêu)(?: tháng| là| khoảng)*\s*(\d+(?:[.,]\d+)?)\s*(?:triệu|tr)/iu)
  if(/(?:có|để dành|tiết kiệm)\s*0\s*(?:đồng|đ|₫)/iu.test(line))p.savings=0
  if(cash)p.savings=amount(cash[1])
  if(/(?:lương|thu nhập)(?: tháng| là| khoảng)*\s*0\s*(?:đồng|đ|₫)/iu.test(line))p.salary=0
  if(/(?:chi tiêu|chi phí|tốn|tiêu)(?: tháng| là| khoảng)*\s*0\s*(?:đồng|đ|₫)/iu.test(line))p.bills=0
  if(salary)p.salary=amount(salary[1])
  if(bills)p.bills=amount(bills[1])
  p.inferred=[]
  if(cash||p.savings===0)p.inferred.push('savings')
  if(salary||p.salary===0)p.inferred.push('salary')
  if(bills||p.bills===0)p.inferred.push('bills')
  if(/đang (?:đi )?làm|nhân viên/iu.test(line))p.role=1
  if(/đang (?:học|là sinh viên)|sinh viên/iu.test(line))p.role=0
  if(/đang kinh doanh/iu.test(line))p.role=2
  if(/hướng nội/iu.test(line))p.personality=0
  if(/hướng ngoại/iu.test(line))p.personality=2
  if(/đã có người yêu|đang hẹn hò/iu.test(line))p.partner=true
  const hobby=line.match(/(?:thích|sở thích là) ([^,.!?]{1,48})/iu)
  if(hobby)p.hobby=hobby[1]
  const dilemma=line.match(/(?:phân vân |nên |chọn )([^.,?!]{1,48}?)\s+(?:hay là|hay|hoặc)\s+([^.,?!]{1,48})(?=[,.?!]|$)/iu)
    ??line.match(/([^.,?!]{1,48}?)\s+(?:hay là|hay|hoặc)\s+([^.,?!]{1,48})(?=[,.?!]|$)/iu)
  const between=line.match(/giữa ([^,.?!]+?) (?:và|hay|hoặc) ([^,.?!]+)/iu)
  const choices=between??(dilemma&&/ hay | hoặc /iu.test(dilemma[0])?dilemma:null)
  if(choices){
    p.alternatives=[choices[1].trim(),choices[2].trim()]
    p.routes=[inferRoute(choices[1]),inferRoute(choices[2])]
  }
  const aim=positive.match(/(?:đam mê|mục tiêu là|muốn|theo đuổi) ([^,.!?]{1,48})/iu)
  if(aim&&!/ hay | hoặc /iu.test(aim[1]))p.goal=aim[1].trim()
  const fear=positive.match(/(?:sợ|lo rằng|lo nhất là|lo lắng về) ([^.,!?]{1,44})/iu)
  if(fear){
    p.worry='Sợ '+fear[1]
    p.response=0
  }
  if(/thích thử|thích mạo hiểm/iu.test(line))p.response=2
  if(/hay trì hoãn|thiếu kỷ luật/iu.test(line))p.discipline=35
  if(/nhút nhát|thiếu tự tin/iu.test(line))p.confidence=35
  if(/rất tự tin/iu.test(line))p.confidence=80
  if(/người yêu của|cho người yêu|với người yêu|đã kết hôn/iu.test(line))p.partner=true
  if(/ưu tiên gia đình|cho (?:người yêu|bố mẹ|gia đình)|gần bố mẹ/iu.test(line))p.priority=0
  else if(/kiếm tiền|ưu tiên tài chính/iu.test(line))p.priority=2
  else if(/thời gian riêng|cho bản thân/iu.test(line))p.priority=3
  if(/kiệt sức|rất mệt/iu.test(line))p.energy=30
  if(/áp lực|căng thẳng/iu.test(line))p.stress=65
  if(/gia đình không khá giả|tài chính eo hẹp/iu.test(line)&&!p.inferred.includes('savings'))p.savings=3000
  if(hobby)p.hobby=hobby[1].split(/ nhưng | và /iu)[0]
  if(!choices&&hobby&&/nghỉ học|bỏ học/iu.test(line)){
    p.alternatives=['Tiếp tục học',p.hobby]
    p.routes=[0,2]
    p.goal=p.hobby
  }
  const close=line.match(/bạn thân (?:tên |là )?([\p{L} ]{1,28})(?=[.,!?]|$)/iu)
  if(close)p.people[1]=close[1].trim()
  const partner=line.match(/người yêu (?:tên |là )([\p{L} ]{1,28})(?=[.,!?]|$)/iu)
  if(partner){p.people[3]=partner[1].trim();p.partner=true}
  p.status='unknown'
  if(/đã chia tay|đã ly hôn/iu.test(line))p.status='separated'
  else if(/độc thân|chưa có (?:người yêu|bạn đời)/iu.test(line))p.status='single'
  else if(/(?:đã kết hôn|đã lập gia đình|đã có vợ|đã có chồng)/iu.test(line))p.status='married'
  else if(/đang yêu|đang có người yêu/iu.test(line))p.status='dating'
  else if(p.partner&&!/chưa (?:có người yêu|hẹn hò)/iu.test(line))p.status='dating'
  p.partner=p.status==='married'||p.status==='dating'
  const child=line.match(/(?:có |nuôi )?con (?:đã |gần )?(\d+) tuổi/iu)
  if(child&&+child[1]<=17)p.childAge=+child[1]

  return p
}

export const routeNames=['Học tập','Đi làm','Dự án riêng','Nghỉ ngơi','Du học','Gặp gỡ']
export function inferRoute(s:string){
  if(/du học|nước ngoài/iu.test(s))return 4
  if(/kinh doanh|khởi nghiệp|đam mê|làm game|dự án|tự do/iu.test(s))return 2
  if(/gia đình|bạn bè|tình yêu|người yêu|bố mẹ/iu.test(s))return 5
  if(/không (?:muốn )?nghỉ/iu.test(s))return 1
  if(/nghỉ|thư giãn/iu.test(s))return 3
  if(/học|trường/iu.test(s))return 0
  return 1
}
