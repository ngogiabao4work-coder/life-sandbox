import type {Commitment} from '../engine/feedback.ts'
import type {Plan} from '../engine/schedule.ts'
export const labels={work:'Ca làm',study:'Làm bài',second:'Mục tiêu phụ',spare:'Dự phòng',lost:'Đã lỡ'}
export function ics(c:Pick<Commitment,'id'|'at'|'tasks'>,title:string){
  const iso=(ms:number)=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
  const text=(s:string)=>s.replace(/([\\,;])/g,'\\$1').replace(/\r?\n/g,'\\n')
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Life Sandbox//VI']
  for(const t of c.tasks)lines.push('BEGIN:VEVENT','UID:'+c.id+'-'+t.id+'@life.local','DTSTAMP:'+iso(c.at),
    'DTSTART:'+iso(t.a*60000),'DTEND:'+iso(t.b*60000),'SUMMARY:'+text(t.kind==='study'?title:labels[t.kind]),'END:VEVENT')
  return [...lines,'END:VCALENDAR',''].map(l=>{
    let line='',size=0
    for(const ch of l){
      const n=new TextEncoder().encode(ch).length
      if(size+n>75){line+='\r\n ';size=1}
      size+=n;line+=ch
    }
    return line
  }).join('\r\n')
}
export function csv(plans:Plan[]){
  return '\ufeffNhánh,Ca,Thu (đồng),Đã xếp (phút),Dự phòng (phút),Thiếu (phút),Đạt\r\n'+plans.map((r,i)=>
    [i+1,r.jobs.length,r.income,r.main,r.buffer,r.missing,r.valid?'Có':'Không'].join(',')).join('\r\n')
}
export function download(name:string,content:string){
  const url=URL.createObjectURL(new Blob([content],{type:'application/octet-stream'}))
  const a=document.createElement('a')
  a.href=url;a.download=name;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),3000)
}
