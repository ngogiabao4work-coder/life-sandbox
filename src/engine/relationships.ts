import type {Bio} from '../domain/biography.ts'

export const clamp=(v:number)=>Math.min(100,Math.max(0,Math.round(v)))
export const schedules=['Sáng Chủ nhật','Chiều thứ Bảy','Sau giờ làm','Tối thứ Sáu','Trưa thứ Tư']
export const wishes=['Muốn có người lắng nghe','Thích làm dự án chung','Coi trọng sự tin cậy','Cần thời gian bên nhau','Muốn mở rộng nhóm bạn']
export const closeness=(v:number)=>v>=80?'Rất thân':v>=60?'Thân thiết':v>=40?'Gần gũi':v>=20?'Ít liên lạc':'Xa cách'
import {person} from './people.ts'
export type Tie=ReturnType<typeof person>&{known:boolean,bond:number,last:number,memory:string,visits:number,missed:number}
export function network(b:Bio):Tie[]{
  return [...b.bonds,68,30].map((bond,i)=>({
    ...person(i,bond,b.age),known:i<3||i===3&&b.partner,bond,last:0,visits:0,missed:0,
    memory:['Bữa cơm gia đình','Lần đầu cùng lên ý tưởng','Cùng làm ca đầu tiên','Buổi hẹn đầu','Buổi gặp ở bến cảng'][i]
  }))
}
export function available(i:number,month:number){
  return (month+i*3)%[6,5,4,7,3][i]!==[4,2,1,5,1][i]
}

export function phoneOnly(tie:Tie,index:number,n:number,inviter:number,remote:boolean){
  return remote||tie.awayUntil>n||tie.conflict>=65||(index!==inviter&&!available(index,n))||(tie.known&&(tie.bond<20||tie.missed>=2))
}
export const busyReasons=['Đang về quê','Đang chạy hạn dự án','Đang trực ca','Đã có hẹn với gia đình','Đang đi xa']
export function connect(before:Tie[],month:number,target:number,inviter:number,pressure:boolean,reason:string,remote:boolean){
  const ties=before.map(t=>({...t}))
  let reply='',support=0
  ties.forEach((tie,i)=>{
    const invited=inviter===i
    if(i===target){
      const newFace=!tie.known
      const busy=!invited&&!available(i,month)
      const hesitant=tie.known&&(tie.bond<20||tie.missed>=2)
      const call=phoneOnly(tie,i,month,inviter,remote)
      const gain=call?4:newFace?8:i===2&&pressure?12:10
      tie.bond=clamp(tie.bond+gain)
      tie.known=true
      tie.last=month+1
      tie.visits++
      tie.missed=0
      tie.memory=call?'Một cuộc gọi ngắn':reason
      reply=hesitant?'“Mình lỡ hẹn nhiều lần rồi. Cứ nói chuyện lại từ từ nhé.”':
        i===0?(call?'“Nghe giọng con là vui rồi.”':'“Có con về nhà vui hẳn lên.”'):
        busy?'“Mình đang bận, nhưng nghe giọng bạn cũng vui rồi.”':
        remote||tie.awayUntil>month?'“Dù cách xa, mình vẫn còn những cuộc gọi thế này.”':
        newFace?'“Hẹn lần sau mình lại gặp nhau nhé!”':
        tie.bond>=80?'“Có chuyện gì cứ gọi mình, kể cả lúc khó khăn.”':
        i===2?'“Lần tới có cơ hội mình sẽ rủ bạn cùng làm.”':
        i===3?'“Cảm ơn vì đã dành buổi này cho hai đứa.”':'“Lần tới mình lại làm cùng nhau nhé!”'
      support=call?3:tie.bond>=70?12:8
    }else if(tie.known){
      const away=month+1-tie.last
      const missed=invited?5:0
      const drift=away>(i===3?1:3)?(i===3?4:i===0?1:2):0
      tie.bond=clamp(tie.bond-missed-drift-(pressure&&away>1?1:0))
      if(invited){
        tie.missed++
        tie.memory='Lời mời bị bỏ lỡ'
        if(target<0)reply=tie.bond<35?'“Có lẽ lúc khác mình sẽ nhắn lại.”':'“Tiếc thật. Khi nào rảnh nhắn mình nhé.”'
      }
    }
  })
  return {ties,reply,support}
}
