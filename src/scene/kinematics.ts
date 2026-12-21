import {Vector3} from 'three'

export function elbow(start:Vector3,end:Vector3,pole:Vector3,a:number,b:number){
  const axis=end.clone().sub(start)
  const d=Math.min(a+b-.0001,Math.max(Math.abs(a-b)+.0001,axis.length()))
  if(axis.lengthSq()<1e-9)axis.set(0,-1,0)
  axis.normalize()
  const along=(a*a-b*b+d*d)/(2*d)
  const normal=pole.clone().addScaledVector(axis,-pole.dot(axis))
  if(normal.lengthSq()<1e-9)normal.crossVectors(axis,Math.abs(axis.y)<.9?new Vector3(0,1,0):new Vector3(1,0,0))
  const joint=start.clone().addScaledVector(axis,along).addScaledVector(normal.normalize(),Math.sqrt(Math.max(0,a*a-along*along)))
  return {joint,tip:start.clone().addScaledVector(axis,d)}
}
export function stride(distance:number,side:number){
  const step=.66,phase=(distance/step+(side===1?.5:0))%1
  const t=Math.max(0,2*phase-1)
  return {forward:step*(.25-phase+t*t*(3-2*t)),lift:.115*Math.sin(Math.PI*t)**2,
    swing:-Math.cos(2*Math.PI*phase),roll:.23*Math.sin(2*Math.PI*t)}
}
export const blend=(u:number)=>{const x=Math.max(0,Math.min(1,u));return x*x*(3-2*x)}
