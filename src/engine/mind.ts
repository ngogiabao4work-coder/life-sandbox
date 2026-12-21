import type {Bio} from '../domain/biography.ts'
import {clamp} from './relationships.ts'

export type Mind={energy:number,stress:number,joy:number,drive:number}
export const mindNames={energy:'Năng lượng',stress:'Căng thẳng',joy:'Hài lòng',drive:'Động lực'}
export function capacity(m:Mind){
  return Math.max(.42,Math.min(1,.54+m.energy*.004+m.drive*.004-m.stress*.003))
}
type Factors={
  load:number,sleep:number,support:number,rest:boolean,short:boolean,
  practice:number,profit:number,surprise:number,success:boolean,lonely:boolean
}
// Deliberately transparent game rules. Each state approaches a target rather
// than accumulating an unbounded bonus for repeating one easy choice.
export function reflect(p:Bio,m:Mind,f:Factors){
  const strain=Math.max(0,f.load-36)
  const tired=Math.max(0,8-f.sleep)
  const sensitivity=[.72,1,1.32][p.sensitivity]
  const isolation=f.lonely?[1,6,13][p.personality]:0
  const comfort=f.support*[.75,1,1.25][p.personality]
  const stress=clamp(m.stress*.55+.45*(19+sensitivity*(strain*2+12*tired+
    (f.short?38:0)+isolation+f.surprise)-comfort-(f.rest?17:0)))
  const energy=clamp(m.energy*.46+.54*(96-.43*stress-1.3*strain-10*tired+(f.rest?18:0)))
  const priority=[f.support>0,f.practice>=24,f.profit>=0,f.rest||f.load<36][p.priority]
  const joy=clamp(m.joy*.6+.4*(43+energy*.31-stress*.23+comfort-isolation+
    (priority?14:-7)+(f.success?9:0)))
  const drive=clamp(m.drive*.57+.43*(26+.56*joy+energy*.24-.22*stress+(f.success?16:0)))
  return {energy,stress,joy,drive}
}
export function feeling(m:Mind){
  if(m.energy<35)return 'Mệt mỏi'
  if(m.stress>=65)return 'Nhiều áp lực'
  if(m.joy>=75)return 'Hạnh phúc'
  if(m.drive>=74)return 'Đầy hứng khởi'
  if(m.joy<45)return 'Trầm lắng'
  return 'Bình tâm'
}
