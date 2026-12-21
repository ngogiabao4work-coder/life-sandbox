import {instant} from './calendar.ts'
import type {Config,Shock} from './state.ts'
import {Temporal} from '@js-temporal/polyfill'

export function example(blank=false):Config{
  const zone='Asia/Ho_Chi_Minh'
  const today=Temporal.Now.plainDateISO(zone)
  const date=blank?today.add({days:(8-today.dayOfWeek)%7}).toString():'2027-03-01'
  const free=[0,2,4,5,6].map(day=>({
    day,start:day<5?1080:480,end:day<5?1260:day===5?720:660,shift:day<5
  }))
  return {
    date,zone,title:blank?'Mục tiêu mới':'Đồ án',weeks:8,need:blank?0:3600,second:0,due:56,block:60,
    reserve:blank?0:480,minimum:blank?0:2400000,pay:blank?0:150000,initial:0,delay:0,route:15,
    included:true,duration:180,rest:0,free:blank?[]:free,busy:[],extra:[],events:[],fixed:[],
    cut:instant(date,zone),shifts:[],locks:[],seed:2027,policy:'keep',
    source:blank?'Người dùng nhập':'Dữ liệu mẫu',weight:75,product:'',low:null,high:null
  }
}
export function saturday(p:Config):Shock{
  const day=Math.min(p.weeks-1,2)*7
  const at=(d:number,m=0)=>instant(p.date,p.zone,d*1440+m)
  return {eventId:'sat',label:'Mất sáng thứ Bảy',observedAt:at(day),effectiveAt:at(day+5,480),
    end:at(day+5,720),cost:0,delay:0,scope:'all',source:'Giả định'}
}
