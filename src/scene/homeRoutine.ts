import type {Pose} from './routine.ts'
import {blend} from './kinematics.ts'

// Bedside, reading corner, door. Motion along each segment uses distance in world units.
export function morningWalk(seconds:number,energy:number):Pose{
  const time=seconds%7
  const pace=.8+.003*energy
  const reach=Math.min(1.54,time*pace)
  const progress=reach/1.54
  const next=Math.max(0,time-3.9)
  const toDoor=Math.min(1.48,next*pace)
  const x=.73-.19*progress-.21*toDoor
  const z=-.91+1.529*progress+.978*toDoor
  const yaw=-.124+.67*blend((time-2.05)/.56)-.76*blend((time-3.26)/.64)
  const readingWeight=blend((time-2.1)/.4)-blend((time-3.33)/.4)
  const walking=reach<1.54||next>0&&toDoor<1.48
  return {x,z,yaw,seconds,distance:reach+toDoor,walking,sit:0,reading:readingWeight>0,
    readingWeight,working:false,sleeping:false,outdoor:false}
}
