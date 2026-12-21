import {atTime,type Plan} from '../engine/schedule.ts'
import {blend} from './kinematics.ts'
import {local} from '../domain/calendar.ts'

export const outfits=[
  {name:'Quýt',coat:'#ff723e',hood:'#ce4229'},
  {name:'Biển',coat:'#318db8',hood:'#165579'},
  {name:'Lá',coat:'#34a576',hood:'#1e7654'},
  {name:'Hoa sim',coat:'#a380dd',hood:'#663c9c'}
]
export function climate(plan:Plan,t:number){
  const day=Math.floor((t-plan.start)/1440)
  const hour=Math.floor((t-plan.start)/360)
  const rainy=((plan.p.seed+day*19+hour*7)%11+11)%11<2
  return {rainy,day}
}
export function movement(r:Plan,t:number,minute?:number,bedtime=1350){
  const {current,segment,event}=atTime(r,t)
  const seconds=(t-r.start)*60
  const studying=current?.kind==='study'||current?.kind==='second'
  if(segment){
    const back=segment.kind==='return',walking=segment.kind!=='work'
    // Tile a block of the street for long commutes. Keep both endpoints
    // exact, with an integral number of full strides between shops.
    const duration=segment.b-segment.a
    const blocks=walking?Math.max(0,Math.round((duration*60*.92-9.9)/15.18)):0
    const length=9.9+blocks*15.18
    const travelled=length*(t-segment.a)/duration
    const along=back?length-travelled:walking?travelled:length
    const x=along>=blocks*15.18?along-blocks*15.18-4.9:(along+2.69)%15.18-7.59
    return {seconds,x,z:.069,yaw:walking?(back?-1:1)*Math.PI/2:0,
      walking,distance:walking?travelled:0,sit:0,outdoor:true,working:!walking,
      sleeping:false,reading:false,readingWeight:0}
  }
  const next=r.tasks.find(s=>(s.kind==='study'||s.kind==='second')&&s.a>t)
  const last=r.tasks.findLast(s=>(s.kind==='study'||s.kind==='second')&&s.b<=t)
  const away=studying?0:Math.min((next?.a??Infinity)-t,t-(last?.b??-Infinity))
  const progress=blend((away*60-.75)/3.2)
  const returning=!!next&&next.a-t<.07
  const sit=1-blend(away*60/.85)
  const sideways=returning?-Math.PI/2:Math.PI/2
  if(minute===undefined){
    const d=local(t,r.p.zone)
    minute=d.hour*60+d.minute
  }
  const sleeping=!event&&!current&&progress===1&&(minute<360||minute>=bedtime)
  const reading=!event&&!sleeping&&progress===1&&!!(!current||current.kind==='spare')
  return {seconds,x:sleeping?2.12:-1.58+2.14*progress,z:sleeping?-.128:.69+.19*progress,
    yaw:.24+(sideways-.24)*blend(away*60/.83)+(.52-sideways)*blend((away*60-3.32)/.73),
    walking:progress>0&&progress<1,distance:2.148*(returning?1-progress:progress),sit,outdoor:false,working:false,
    sleeping,reading,readingWeight:reading?blend((away*60-4.05)/.82):0}
}
export type Pose=ReturnType<typeof movement>
