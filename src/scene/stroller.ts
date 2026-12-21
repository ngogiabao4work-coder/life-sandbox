import type {Group} from 'three'
import {group,vec,type Kit} from './shapes.ts'

// Handle centres and wheel radii are in the same local space as the walking rig.
export function stroller(parent:Group,k:Kit){
  const root=group(parent)
  const {line,box,ball,tube}=k
  const frame=group(root)
  const wheels:Group[]=[]
  for(const side of [-1,1]){
    const x=side*.264
    line(frame,'#40526b',vec(x,.97,-.31),vec(x,.116,.27),.027)
    line(frame,'#40526b',vec(x,.116,-.2),vec(x,.57,.19),.027)
    for(const z of [-.2,.27]){
      const wheel=group(root,x,.122,z)
      tube(wheel,'#2c3e54',0,0,0,.122,.068).rotation.z=Math.PI/2
      tube(wheel,'#f2e5c5',0,0,0,.081,.071).rotation.z=Math.PI/2
      ball(wheel,'#ed7741',side*.039,.05,0,.024)
      wheels.push(wheel)
    }
  }
  line(frame,'#354e5c',vec(-.3,.97,-.31),vec(.3,.97,-.31),.042)
  box(frame,'#18867e',0,.48,.069,.563,.297,.731,.107)
  box(frame,'#fff3cf',0,.605,.069,.536,.14,.693,.055)
  ball(frame,'#f9b279',0,.738,-.063,.131)
  for(const side of [-1,1])ball(frame,'#352b37',side*.056,.825,.015,.016)
  ball(frame,'#ffb44b',0,.682,.199,.267,.134,.219)
  ball(frame,'#167770',0,.677,-.222,.288,.229,.119)
  k.batch(frame)
  function roll(distance:number){
    for(const wheel of wheels)wheel.rotation.x=distance/.122
  }
  return {root,roll}
}
