import type {Bio} from '../domain/biography.ts'
import type {Move} from './encounters.ts'
import {clamp,type Tie} from './relationships.ts'

export const characters=[
  {nature:'Chu đáo',dream:'Mở một khu vườn nhỏ',away:'về quê chăm vườn',win:'đón lứa hoa đầu tiên'},
  {nature:'Sáng tạo',dream:'Làm họa sĩ độc lập',away:'chuyển thành phố để mở xưởng vẽ',win:'mở triển lãm cá nhân'},
  {nature:'Thực tế',dream:'Dẫn dắt nhóm riêng',away:'nhận việc ở chi nhánh mới',win:'được giao dẫn dắt một nhóm'},
  {nature:'Độc lập',dream:'Đi xa để học nghề',away:'đi học ở thành phố khác',win:'nhận chứng chỉ nghề'},
  {nature:'Cởi mở',dream:'Tạo câu lạc bộ ven biển',away:'đi tìm địa điểm mới',win:'mở câu lạc bộ cuối tuần'}
]
export function person(i:number,bond:number,age:number){
  return {age:age+[27,0,4,0,1][i],trust:bond,respect:Math.round((bond+60)/2),conflict:0,
    affection:bond,progress:0,awayUntil:0,news:'',wins:0,
    milestones:[] as {month:number,line:string}[],
    memories:[] as {month:number,line:string}[]}
}
export function remember(v:Tie,month:number,line:string){
  v.memories=[...v.memories.slice(-5),{month,line}]
}
export function updatePeople(p:Bio,ties:Tie[],n:number,move:Move,target:number,inviter:number,
  roll:(i:number)=>number){
  const news:string[]=[]
  ties.forEach((v,i)=>{
    const friend=characters[i]
    const met=target===i,missed=inviter===i&&!met&&v.known
    const listens=met&&move.startsWith('listen')
    const repair=met&&move.startsWith('repair')
    const shared=met&&['care','help','team','family','mentor','promise'].includes(move)
    const drift=v.known&&n-v.last>5
    v.trust=clamp(v.trust+(met?repair?10:listens?7:4:missed?-7:drift&&n%4===0?-1:0))
    v.respect=clamp(v.respect+(shared?7:listens?4:missed?-3:0))
    v.affection=clamp(v.affection+(met?listens?10:5:missed?-4:drift?-1:0))
    v.conflict=clamp(v.conflict+(missed?14:repair?-32:listens?-16:met?-6:drift&&i===3?4:-1))
    if(met&&v.conflict>=50)v.bond=clamp(v.bond-3)
    if(met||missed)remember(v,n,v.memory)
    let milestone=''
    if(i===1&&move==='team')milestone='Cùng làm bản thử'
    if(i===1&&v.missed>=2&&!met&&v.progress>=20&&!v.milestones.some(e=>e.line==='Mời cộng sự mới')){
      milestone='Mời cộng sự mới'
      news.push(p.people[i]+' đã mời một cộng sự cùng làm dự án.')
    }
    if(i===1&&p.rules&&missed&&v.milestones.at(-1)?.line==='Cùng làm bản thử'&&move!=='launch'&&n===2){
      milestone='Lỡ buổi làm chung đã hẹn'
      v.trust=clamp(v.trust-4)
      v.conflict=clamp(v.conflict+5)
    }
    if(i===3&&move==='promise')milestone='Về chung một nhà'
    if(i===3&&move==='family')milestone='Đón con'
    if(i===3&&move==='split')milestone='Chia tay'
    if(repair)milestone='Đã trò chuyện để hàn gắn'
    if(milestone&&v.milestones.at(-1)?.line!==milestone)v.milestones=[...v.milestones,{month:n,line:milestone}]
    if(n%12===0)v.age++
    const luck=roll(i)
    const wasAway=v.awayUntil===n
    v.progress+=3+Math.floor(luck*8)+(shared?12:listens?5:0)
    v.news=''
    if(wasAway)v.news='trở về sau thời gian đi xa'
    else if(v.progress>=100){
      v.progress-=100
      v.wins++
      v.news=friend.win
    }else if(n>=4&&v.awayUntil<n&&luck<.056){
      v.awayUntil=n+4+Math.floor(roll(i+7)*9)
      v.news=friend.away
      if(i===3&&v.known)v.conflict=clamp(v.conflict+12)
    }
    if(v.known&&v.news){
      if(v.news===friend.away||wasAway)v.milestones=[...v.milestones,{month:n,line:v.news}]
      const item=p.people[i]+' '+v.news+'.'
      remember(v,n,item)
      news.push(item)
    }
    if(met&&n>1&&v.visits>1&&v.trust>=70&&v.conflict<30&&v.last===n&&v.visits%3===0)
      news.push(p.people[i]+' bắt đầu chia sẻ nhiều hơn về ước mơ “'+friend.dream.toLowerCase()+'”.')
  })
  return news
}
export function response(move:Move,i:number,t:Tie){
  if(move.startsWith('repair'))return t.conflict>=40?'“Mình cần thêm chút thời gian. Cảm ơn vì đã nói ra.”':'“Lần tới, mình nói với nhau sớm hơn nhé.”'
  if(move.startsWith('listen'))return ['“Có lúc con gọi chỉ để nghe chuyện trong vườn, vậy là vui rồi.”',
    '“Tớ cứ sợ tranh của mình chẳng ai thích. Hôm nay tớ sẽ đăng thử một bức.”',
    '“Thật ra mình cũng lo khi phải dẫn dắt cả nhóm.”',
    '“Mình muốn có sự nghiệp riêng và cũng muốn có bạn ở bên.”',
    '“Có người ủng hộ, mình dám mở buổi gặp đầu tiên rồi.”'][i]
  if(move==='promise')return '“Vậy mình cùng xây một mái nhà nhé.”'
  if(move==='family')return '“Từ tháng này, mình chia nhau những buổi trông con nhé.”'
  if(move==='reunion'&&i!==1)return '“Đọc lại những tin nhắn cũ, mình đã muốn gọi cho bạn nhiều lần.”'
  if(i===1&&move==='reunion'&&t.milestones.some(e=>e.line==='Cùng làm bản thử'))
    return '“Tớ vẫn giữ phác thảo của lần đầu hai đứa cùng làm.”'
  if(i===1&&move==='meet1'&&t.milestones.some(e=>e.line==='Mời cộng sự mới'))
    return '“Hôm nào tớ giới thiệu cậu với nhóm mới nhé?”'
  if(t.conflict>=55)return '“Mình vẫn còn buồn về những lần lỡ hẹn.”'
  return ''
}
