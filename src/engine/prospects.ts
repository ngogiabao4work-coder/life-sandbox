import type {Bio} from '../domain/biography.ts'
import {advance,automatic,type Month} from './lifetime.ts'
import type {Move} from './encounters.ts'

export type Trial={profile:Bio,origin:Month,actions:[Move,Move],horizon:number,fixed?:boolean}
export const sampleSize=200
export function simulate(trial:Trial,count=sampleSize){
  const {profile,origin,actions,horizon}=trial
  const firstShort:number[][]=[[],[]]
  const example:string[][]=[[],[]]
  const results=actions.map(()=>({short:0,stressed:0,isolated:0,joy:[] as number[],cash:[] as number[],skill:[] as number[]}))
  for(let i=0;i<count;i++){
    const p={...profile,seed:(profile.seed+i*7919)%1000000}
    actions.forEach((move,side)=>{
      let current=origin
      let short=false,stressed=false,isolated=false
      for(let month=0;month<horizon;month++){
        const decision=month===0?move:trial.fixed?'normal':automatic(p,current,'balance')
        current=advance(p,current,decision)
        const gap=(current.oneTime??0)>0&&(current.beforePay??0)<0
        if(!short&&(gap||current.cash<0))firstShort[side].push(gap?month:month+1)
        short ||= current.cash<0||gap
        if(i===0)example[side].push([month+1,current.story,(current.cash*1000).toLocaleString('vi-VN')+' ₫'].join(' · '))
        stressed ||= current.mind.stress>=65
        isolated ||= current.inner.loneliness>=55
      }
      const r=results[side]
      r.short+=Number(short)
      r.stressed+=Number(stressed)
      r.isolated+=Number(isolated)
      r.cash.push(current.cash)
      r.skill.push(current.skill-origin.skill)
      r.joy.push(current.mind.joy)
    })
  }
  function bounds(values:number[]){
    values.sort((a,b)=>a-b)
    const at=(q:number)=>values[Math.floor((values.length-1)*q)]
    return {low:at(.1),median:at(.5),high:at(.9)}
  }
  return results.map((r,side)=>{
    const other=results[1-side]
    const diff=r.cash.map((cash,i)=>cash-other.cash[i])
    const wins=diff.filter(x=>x>0).length
    const equal=diff.filter(x=>x===0).length
    return {wins,equal,diff:bounds(diff),example:example[side],first:firstShort[side].length?Math.min(...firstShort[side]):null,
      short:r.short,stressed:r.stressed,isolated:r.isolated,
      cash:bounds([...r.cash]),joy:bounds(r.joy),skill:bounds(r.skill)}
  })
}
export type Projection=ReturnType<typeof simulate>
