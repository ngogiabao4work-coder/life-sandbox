import {Temporal} from '@js-temporal/polyfill'
import {z} from 'zod'
import {instant,local,length,overlap,type Span} from '../domain/calendar.ts'
import {example} from '../domain/sample.ts'
import {schedule} from './schedule.ts'
import {task} from '../domain/state.ts'

export const zone='Asia/Ho_Chi_Minh'
export const today=()=>Temporal.Now.plainDateISO(zone)
export const currentMinute=()=>Math.ceil(Date.now()/60000)

export const goalSchema=z.object({
  id:z.uuid(),title:z.string().trim().min(1).max(80),
  minutes:z.int().min(15).max(14400),
  deadline:z.iso.date(),start:z.int().min(0).max(1439),end:z.int().min(1).max(1439),
  days:z.array(z.int().min(1).max(7)).min(1).max(7),
  from:z.int().positive(),skip:z.array(z.iso.date()),
  done:z.array(task),conflicts:z.array(z.iso.date()).default([])
})
export type Goal=z.infer<typeof goalSchema>
export function newGoal():Goal{
  return {id:crypto.randomUUID(),title:'',minutes:180,deadline:today().add({days:6}).toString(),
    start:1080,end:1140,days:[1,2,3,4,5,6,7],from:currentMinute(),skip:[],done:[],conflicts:[]}
}

function windows(goal:Goal){
  const first=local(goal.from,zone).toPlainDate()
  const days=first.until(goal.deadline).days+1
  const completed=goal.done.reduce((total,t)=>total+length(t),0)
  if(days<1||days>90)throw Error('Chọn hạn từ hôm nay đến 90 ngày tới.')
  if(goal.end<=goal.start)throw Error('Giờ kết thúc cần sau giờ bắt đầu trong cùng ngày.')
  if(!goal.days.length)throw Error('Chọn ít nhất một ngày rảnh.')
  if(goal.minutes<completed)throw Error('Tổng thời gian phải ít nhất bằng phần đã làm.')
  const slots=[]
  const occupied=new Set([...goal.skip,...goal.done.map(t=>local(t.a,zone).toPlainDate().toString())])
  for(let i=0;i<days;i++){
    const date=first.add({days:i})
    if(!goal.days.includes(date.dayOfWeek)||occupied.has(date.toString()))continue
    const a=instant(date.toString(),zone,goal.start)
    if(a>=goal.from)slots.push({a,b:a+goal.end-goal.start,date:date.toString()})
  }
  return {slots,first,days,completed}
}

// Keep other tasks stable when a new one is added. Only reconsider conflicts
// for the task being created, rescheduled or edited.
export function avoidBusy(goal:Goal,busy:Span[]):Goal{
  const conflicts=windows(goal).slots.filter(s=>busy.some(t=>overlap(s,t))).map(s=>s.date)
  return {...goal,conflicts}
}

export function arrange(goal:Goal){
  const {slots,first,days,completed}=windows(goal)
  const extra=slots.filter(s=>!goal.conflicts.includes(s.date)).map(({a,b})=>({a,b}))
  const plan=schedule({...example(true),date:first.toString(),title:goal.title,
    cut:goal.from,weeks:Math.ceil(days/7),due:days,need:goal.minutes-completed,block:1,extra})
  const sessions=plan.tasks.filter(t=>t.kind==='study')
  return {completed,plan,sessions,conflicts:slots.length-extra.length}
}
export type Arrangement=ReturnType<typeof arrange>

export function advance(goal:Goal,action:'done'|'skip',now=currentMinute()):Goal{
  const next=arrange(goal).sessions[0]
  if(!next)throw Error('Cần thêm giờ rảnh.')
  if(action==='done')return {...goal,done:[...goal.done,next]}
  const date=local(next.a,zone).toPlainDate().toString()
  // Skip one date, including when marking a missed session after the deadline.
  return {...goal,skip:[...goal.skip,date],from:Math.max(goal.from,Math.min(now,instant(goal.deadline,zone,1439)))}
}
