import type {Bio} from '../domain/biography.ts'
import {clamp} from './relationships.ts'
import type {Mind} from './mind.ts'
import type {Move} from './encounters.ts'

export const responses=['Muốn chắc chắn rồi mới thử','Thử từng bước nhỏ','Thích thử thách']
export const innerNames={confidence:'Tự tin',fear:'Sợ thất bại',loneliness:'Cô đơn',regret:'Tiếc nuối',
  discipline:'Kỷ luật',delay:'Trì hoãn',resilience:'Khả năng đứng dậy'}
export function temperament(p:Bio){
  return {confidence:p.confidence,fear:[58,31,18][p.response],loneliness:18,regret:0,
    discipline:p.discipline,delay:Math.max(0,75-p.discipline),resilience:[36,54,66][p.response],
    setbacks:0,series:0,passion:0,missed:'',voice:'Mình muốn thử xem điều gì sẽ xảy ra.'}
}
export type Inner=ReturnType<typeof temperament>
export function focus(m:Mind,a:Inner){
  const habits=.002*(a.discipline-60)+.002*(a.confidence-60)-.003*(a.delay-15)
  const strain=.002*Math.max(0,a.fear-35)+.001*a.regret
  return Math.max(.32,Math.min(1,.54+m.energy*.004+m.drive*.004-m.stress*.003+habits-strain))
}
type Experience={
  m:Move,success:boolean,setback:boolean,rest:boolean,training:boolean,missed:string,
  lonely:boolean,support:number,stress:number,conflict:number
}
export function processMonth(p:Bio,a:Inner,f:Experience){
  const talking=f.support>0,reflecting=f.m==='reflect'
  const passion=f.m==='hobby'||f.m==='build'||f.m==='team'
  const series=f.training?a.series+1:0
  const setbacks=a.setbacks+Number(f.setback)
  const learned=f.setback&&(a.resilience>=60||talking&&a.resilience>=45)
  const resilience=clamp(a.resilience+(reflecting?7:learned?4:f.setback?-3:talking?1:0))
  const fear=clamp(a.fear*.9+[5,3,2][p.response]+(f.setback?learned?3:17:0)-
    (f.success?11:reflecting?9:talking?3:0)+Math.max(0,f.stress-60)*.12)
  const confidence=clamp(.92*a.confidence+4+(f.setback?learned?3:-12:0)+
    (f.success?11:series>=2?3:reflecting?5:0)-Math.max(0,fear-60)*.09)
  const loneliness=clamp(a.loneliness*.8+(f.lonely?[8,15,21][p.personality]:3)-
    f.support+f.conflict*.05)
  const regret=clamp(a.regret*.88+(f.missed?14:0)+(f.setback&&!learned?10:0)-(reflecting?16:talking?6:0))
  const discipline=clamp(.94*a.discipline+3+(series>=2?4:f.m==='work'&&f.stress>55?-4:reflecting?2:0))
  const delay=clamp(.66*a.delay+.34*(45+.29*fear+.28*f.stress-.52*discipline-.24*confidence)
    -(reflecting?9:series>1?5:0))
  let voice='Mình muốn giữ nhịp sống này thêm một chút.'
  if(f.setback)voice=learned?'Lần này chưa được, nhưng mình đã biết nên sửa chỗ nào.':'Mình sợ sẽ lại thất bại nếu thử lần nữa.'
  else if(reflecting)voice='Mình đã chọn được một việc nhỏ để bắt đầu lại.'
  else if(loneliness>=55)voice='Dạo này mình có bao nhiêu chuyện để kể mà chưa biết gọi cho ai.'
  else if(f.stress>=65)voice='Mình muốn có một tối thảnh thơi, không phải nghĩ tới ngày mai.'
  else if(f.success)voice='Mình đã làm được. Ước gì có người ở đây để ăn mừng cùng mình.'
  else if(f.missed&&p.priority===0)voice='Mình vẫn nghĩ về lời hẹn với '+f.missed+'.'
  else if(talking)voice='Có người lắng nghe, mình thấy nhẹ lòng hơn.'
  else if(passion)voice='Lúc làm điều mình thích, mình quên cả nhìn đồng hồ.'
  else if(fear>55&&p.worry!=='Chưa cung cấp')voice='Điều làm mình chần chừ nhất là “'+p.worry.toLowerCase()+'”.'
  else if(series>=3)voice='Đều đặn '+series+' tháng rồi. Bắt đầu dễ hơn hồi trước.'
  else if(f.rest)voice='Một khoảng lặng cũng đáng giá.'
  return {resilience,confidence,fear,loneliness,regret,discipline,delay,series,setbacks,
    passion:a.passion+Number(passion),missed:f.missed||a.missed,voice}
}
