import {schedule} from '../domain/conditions.ts'
import {morningWalk} from './homeRoutine.ts'
import {Temporal} from '@js-temporal/polyfill'
import {ageAt,type Bio} from '../domain/biography.ts'
import type {Month} from '../engine/lifetime.ts'
import type {Pose} from './routine.ts'

export type Visit='moment'|'home'|'town'|'sleep'|'morning'|'twins'
export function snapshot(p:Bio,s:Month,visit:Visit|boolean=false,twin?:Month){
  const date=Temporal.PlainYearMonth.from(p.month).add({months:s.n}).toPlainDate({day:15})
  const monday=date.subtract({days:date.dayOfWeek-1})
  const days=Array.from({length:7},(_,i)=>monday.add({days:i}).day)
  const look={age:ageAt(p,s.n),hair:p.hair,skin:p.skin,...s.mind,guest:false}
  const inside=visit===true||visit==='home'
  const place=inside||visit==='morning'||visit==='sleep'?'home':visit==='twins'?'friends':s.place
  const town=visit==='town'||visit!=='twins'&&place==='walk'
  const asleep=visit==='sleep'
  const away=s.contract?.away&&schedule(s.contract,s.n-(s.origin??0)).active
  const near=s.ties.map((v,i)=>({...v,i})).filter(v=>!(away&&(v.i===0||v.i===3))&&v.known&&v.awayUntil<=s.n&&v.conflict<45&&v.bond>=55)
    .sort((a,b)=>b.last-a.last||b.bond-a.bond)[0]
  const companion=near&&s.role!==4?{coat:(p.coat+1+near.i%3)%4,age:near.age,name:p.people[near.i]}:null
  const childAge=s.childAt<0?-1:Math.floor((s.n-s.childAt+(s.childOffset??0))/12)
  const departure=visit==='town'?2.65:[5,10,10,13,5][s.role]
  const guest=twin?{age:ageAt(p,twin.n),hair:p.hair,skin:p.skin,...twin.mind,guest:false,conversation:true,coat:(p.coat+1)%4}:undefined
  const calling=place==='phone'
  const minute=asleep?1380:visit==='morning'?420:town?890:{friends:1030,phone:1080,home:1110,desk:920,work:630,walk:1020}[place]
  const progress=Math.min(1,s.skill/900)
  const who=twin?1:s.contact
  function pose(seconds:number):Pose{
    if(visit==='morning')return morningWalk(seconds,s.mind.energy)
    if(asleep)return {seconds,x:2.12,z:-.128,yaw:0,walking:false,distance:0,sit:0,outdoor:false,working:false,sleeping:true,reading:false,readingWeight:0}
    const working=place==='work',walking=place==='walk',studying=place==='desk'
    const reading=place==='home',meeting=place==='friends'
    const distance=walking?seconds*(.62+.004*s.mind.energy):0
    const x=walking?(distance+7.59)%15.18-7.59:working?5:studying?-1.58:meeting?-1.01:.56
    const z=studying?.69:meeting?.09:reading?.88:.069
    const yaw=walking?Math.PI/2:working?0:studying?.24:meeting?1.01+.09*Math.sin(seconds):.52
    return {seconds,x,z,yaw,walking,distance,sit:studying?1:0,outdoor:walking||working||meeting,
      working,sleeping:false,reading,readingWeight:reading?1:0}
  }
  const projectMeeting=place==='friends'&&!twin&&who===1&&s.last==='team'
  const tension=twin?0:s.ties[who]?.conflict??0
  const season=date.month
  const rain=town&&season>=6&&season<=9&&s.n%3===1
  return {projectMeeting,tension,season,rain,place,town,guest,departure,companion,childAge,visit,look:{...look,conversation:place==='friends'&&!town,drawing:projectMeeting,tension,calling:calling&&!town,pushing:town&&childAge>=0&&childAge<2},guestAge:s.ties[who]?.age,who,progress,pose,days,week:date.weekOfYear!,minute,
    bond:s.ties[who]?.bond??0,coat:p.coat,home:s.home,awards:s.completed}
}
export type Snapshot=ReturnType<typeof snapshot>
