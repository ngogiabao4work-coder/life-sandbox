import {Temporal} from '@js-temporal/polyfill'
import {z} from 'zod'
import {instant,local} from '../domain/calendar.ts'
import {example} from '../domain/sample.ts'
import type {Task} from '../domain/state.ts'
import {schedule} from './schedule.ts'
import {ledger,type Entry} from './cashflow.ts'

export const zone='Asia/Ho_Chi_Minh'
export const nextDay=()=>Temporal.Now.plainDateISO(zone).add({days:1}).toString()
const cash=z.int().min(0).max(100_000_000_000)
const month=z.int().min(1).max(12)
const name=z.string().trim().min(1).max(64)
const minutes=z.int().min(0).max(840)
export const choiceSchema=z.object({
  name,income:cash,extra:cash,upfront:cash,work:minutes,focus:minutes,
  travel:z.int().min(0).max(240),days:z.int().min(1).max(7),first:z.boolean()
}).refine(p=>p.work+p.focus+2*p.travel<=840,'Tối đa 14 giờ cho công việc, đi lại và mục tiêu mỗi ngày.')
  .refine(p=>p.work>0||!p.travel,'Đặt thời gian đi lại bằng 0 nếu không đi làm.')
export type Choice=z.infer<typeof choiceSchema>
export const decisionSchema=z.object({
  question:name,goal:name,date:z.iso.date().min(10).refine(s=>s>='2000-01-01'&&s<'2099-01-01'),
  savings:cash,cost:cash,options:z.tuple([choiceSchema,choiceSchema])
})
export type Decision=z.infer<typeof decisionSchema>
export const experimentSchema=z.object({
  switchAt:month,shock:month,expense:cash,unpaid:z.boolean()
})
export type Experiment=z.infer<typeof experimentSchema>
export const original=():Experiment=>({switchAt:1,shock:2,expense:0,unpaid:false})
export function examples():Decision[]{
  const base={date:nextDay(),savings:15_000_000,cost:6_000_000}
  const full={name:'Đi làm toàn thời gian',income:12_000_000,extra:0,upfront:0,work:480,focus:60,travel:30,days:5,first:false}
  return [
    {...base,question:'Đi làm hay học nghề?',goal:'Học thiết kế',options:[
      full,{...full,name:'Học nghề và làm thêm',work:240,focus:300,first:true,income:6_000_000,upfront:4_000_000}
    ]},
    {...base,question:'Chuyển nhà gần công ty?',goal:'Học tiếng Anh',cost:4_000_000,options:[
      {...full,name:'Ở lại nhà cũ',travel:70,extra:3_000_000},
      {...full,name:'Chuyển nhà',travel:10,extra:4_000_000,upfront:3_000_000,focus:120,first:true}
    ]},
    {...base,question:'Có nên nhận thêm việc?',goal:'Dự án cá nhân',options:[
      {...full,name:'Giữ lịch hiện tại',focus:120,first:true},
      {...full,name:'Nhận thêm việc',work:600,income:15_000_000,days:6,focus:30}
    ]}
  ]
}

export type Day={
  date:string,start:number,choice:Choice,active:boolean,month:number,work:number,
  travel:number,focus:number,personal:number,spent:number,paid:number
}
export type Outcome={
  days:Day[],cash:number,low:number,first?:number,work:number,travel:number,focus:number,
  personal:number,income:number,spent:number,rows:ReturnType<typeof ledger>['rows']
}
export type Futures=[Outcome[],Outcome[]]

function simulate(d:Decision,x:Experiment,side:0|1,bounds:Temporal.PlainDate[]){
  const entries:Entry[]=[]
  const months:Outcome[]=[]
  let work=0,travel=0,focus=0,personal=0,income=0,spent=0
  for(let i=1;i<=12;i++){
    const start=bounds[i-1],count=start.until(bounds[i]).days
    const useB=side===1&&i>=x.switchAt
    const choice=d.options[useB?1:0]
    const entering=useB?i===x.switchAt:i===1
    const recurring=d.cost+choice.extra
    const days:Day[]=[]
    for(let j=0;j<count;j++){
      const date=start.add({days:j})
      const at=instant(date.toString(),zone)
      const active=date.dayOfWeek<=choice.days
      const dailyWork=active?choice.work:0
      const commute=active?choice.travel*2:0
      const goal=active?choice.focus:0
      const free=960-dailyWork-commute-goal
      const initial=entering&&j===0?choice.upfront:0
      const unexpected=i===x.shock&&j===0?x.expense:0
      // Allocate the last đồng exactly, including short months and leap years.
      const daily=Math.floor(recurring*(j+1)/count)-Math.floor(recurring*j/count)
      const paid=j===count-1&&!(x.unpaid&&i===x.shock)?choice.income:0
      if(initial)entries.push({at,value:-initial,label:'Chi ban đầu · '+choice.name})
      if(unexpected)entries.push({at,value:-unexpected,label:'Phát sinh'})
      if(daily)entries.push({at:at+420,value:-daily,label:'Chi trong ngày'})
      if(paid)entries.push({at:at+1439,value:paid,label:'Thu cuối tháng'})
      const cost=initial+unexpected+daily
      days.push({date:date.toString(),start:at,choice,active,month:i,work:dailyWork,
        travel:commute,focus:goal,personal:free,spent:cost,paid})
      work+=dailyWork
      travel+=commute
      focus+=goal
      personal+=free
      income+=paid
      spent+=cost
    }
    const totals=ledger(d.savings,entries)
    months.push({days,cash:totals.balance,low:totals.low,first:totals.first,
      work,travel,focus,personal,income,spent,rows:totals.rows})
  }
  return months
}

export function compareLives(d:Decision,x:Experiment):Futures{
  const start=Temporal.PlainDate.from(d.date)
  // Anchor to the original day, so Jan 31 → Feb 28 → Mar 31.
  const bounds=Array.from({length:13},(_,i)=>start.add({months:i}))
  return [simulate(d,x,0,bounds),simulate(d,x,1,bounds)]
}

// Work, both journeys and time for the personal goal occupy actual clock slots.
// The same tasks drive WebGL, the activity labels, the weekly view and iCalendar.
export function routine(day:Day):Task[]{
  const tasks:Task[]=[]
  let cursor=day.start+480
  function add(kind:'study'|'work',duration:number){
    if(!duration)return
    const a=cursor,b=a+duration
    tasks.push({kind,id:kind+a,a,b,pay:0,paidAt:b,route:kind==='work'?day.choice.travel:0})
    cursor=b
  }
  if(day.choice.first)add('study',day.focus)
  add('work',day.work+day.travel)
  if(!day.choice.first)add('study',day.focus)
  return tasks
}

export function scenePlan(day:Day,goal:string){
  const date=local(day.start,zone)
  const offset=date.dayOfWeek-1
  const monday=date.subtract({days:offset}).toPlainDate().toString()
  const fixed=routine(day)
  const plan=schedule({...example(true),date:monday,title:goal,need:day.focus,
    weeks:1,due:7,block:1,cut:day.start+1440,fixed})
  return plan
}
export function weekOf(path:Outcome[],anchor:number){
  const days=path.flatMap(m=>m.days)
  const index=days.findIndex(d=>d.start===anchor)
  return days.slice(index,index+7)
}
export const isEvent=(x:Experiment)=>x.expense>0||x.unpaid
