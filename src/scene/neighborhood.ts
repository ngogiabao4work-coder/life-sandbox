import * as T from 'three'
import {group,kit,vec,type Kit} from './shapes.ts'
import {stroller} from './stroller.ts'
import {character} from './character.ts'
import type {Snapshot} from './lifePose.ts'
import type {Pose} from './routine.ts'

export const spots=['Nhà','Trường học','Văn phòng','Vườn ven biển']
const stops=[-7.6,-2.5,2.6,7.4]
// Four stretches of pavement and semicircular turns. Arc length drives heel contact.
export function route(distance:number){
  const straight=15,r=1.15,bend=Math.PI*r
  const length=2*(straight+bend)
  const u=((distance%length)+length)%length
  const sign=u<straight+bend?1:-1
  const v=u%(straight+bend)
  const a=Math.max(0,v-straight)/r
  const x=sign*(Math.min(v,straight)-7.5+Math.sin(a)*r)
  const z=sign*r*Math.cos(a)
  return {x,z,yaw:Math.PI/2+a+(sign===1?0:Math.PI)}
}
export function outing(state:Snapshot,seconds:number):Pose{
  const distance=seconds*(.58+state.look.energy*.004)+state.departure
  const point=route(distance)
  return {...point,seconds,distance,outdoor:true,walking:true,sit:0,readingWeight:0,
    working:false,sleeping:false,reading:false}
}

export function neighborhood(parent:T.Group,k:Kit){
  const root=group(parent),island=group(root)
  const {box,ball,line,tube,shade,batch}=k
  const cream='#fff3d3',wood='#985337',slate='#314a61',gold='#eb9f36',sea='#2a9187'
  box(island,'#b5764c',0,-.72,-1.65,21.7,1.05,11.68,.45)
  box(island,'#7cb578',0,-.21,-1.65,21.58,.38,11.52,.18)
  for(let i=0;i<43;i++)for(let j=0;j<8;j++)
    box(island,['#edc18e','#f6ce9b','#e7b789'][(i*5+j*7)%3],(i-21)*.46,-.029,(j-3.5)*.45,.454,.057,.444)
  function tree(x:number,z:number,size:number){
    const plant=group(island,x,0,z)
    plant.scale.setScalar(size)
    shade(plant,0,.012,0,2.45,1.8,.5)
    tube(plant,wood,0,.74,0,.133,1.51,.78)
    for(let i=0;i<7;i++){
      const a=i*2.4
      const dx=.5*Math.cos(a),dz=.44*Math.sin(a)
      const y=1.6+.34*(i%3)
      line(plant,wood,vec(0,.75,0),vec(dx,y,dz),.058)
      ball(plant,['#389769','#77b953','#569443'][i%3],dx,y,dz,.6,.63,.59)
      ball(plant,'#ffab35',1.6*dx,y-.29,1.7*dz,.103)
    }
  }
  const town=group(root)
  function building(x:number,levels:number,color:string,trim:string,kind:number){
    const shell=group(town,x,0,-4.47)
    const height=levels*1.36+.57
    box(shell,color,0,height/2,0,4.3,height,3.5,.07)
    box(shell,cream,0,.17,0,4.48,.32,3.6,.04)
    for(let floor=0;floor<levels;floor++){
      const y=floor*1.36+.94
      box(shell,cream,0,y+.68,0,4.5,.12,3.66)
      for(const side of [-1,0,1]){
        const door=side===0&&!floor
        const frame=group(shell,side*1.39,y,1.8)
        box(frame,cream,0,0,0,1.04,door?1.68:.99,.12,.04)
        box(frame,door?trim:'#447490',0,door?-.13:0,.072,.86,door?1.59:.81,.091)
        if(door){
          ball(frame,gold,.286,-.27,.156,.057)
          box(frame,cream,0,-.883,.27,1.27,.14,.69,.04)
          continue
        }
        box(frame,'#92d2de',0,.191,.13,.826,.352,.021)
        box(frame,cream,0,0,.148,.05,.85,.03)
        box(frame,cream,0,0,.148,.91,.046,.03)
        box(frame,wood,0,-.49,.111,1.18,.08,.31)
        if(kind!==2){
          box(frame,trim,0,-.448,.308,.969,.22,.186)
          for(let i=-2;i<=2;i++)ball(frame,i%2?'#ff9470':'#ffdf73',i*.172,-.27,.31,.099,.123,.098)
        }
      }
    }
    if(kind===2){
      box(shell,slate,0,height+.14,0,4.61,.29,3.84,.07)
      box(shell,'#a2ced5',.62,height+.51,-.16,1.54,.75,1.69)
      for(let i=0;i<5;i++)box(shell,slate,.68,height+.26+i*.102,.71,1.24,.048,.031)
    }else{
      for(const sign of [-1,1]){
        const roof=box(shell,trim,0,height+.44,sign*.994,4.79,.157,2.27,.05)
        roof.rotation.x=sign*.456
        for(let i=-10;i<=10;i++)
          line(shell,trim,vec(i*.223,height+1.023,0),vec(i*.223,height+.032,sign*2.03),.049)
      }
    }
    if(kind===1){
      const clock=group(shell,0,height+.42,1.84)
      box(clock,color,0,0,0,1.38,1.68,.48,.08)
      tube(clock,slate,0,0,.268,.456,.129).rotation.x=Math.PI/2
      tube(clock,cream,0,0,.349,.391,.045).rotation.x=Math.PI/2
      line(clock,slate,vec(0,0,.398),vec(.19,.161,.398),.035)
      line(clock,slate,vec(0,0,.398),vec(-.182,.022,.398),.025)
      box(clock,trim,0,.863,0,1.59,.146,.66)
    }
    if(kind===0){
      for(let i=-4;i<=4;i++)box(shell,i%2?cream:trim,.17*i,1.632,2.11,.17,.126,.742).rotation.x=.27
      box(shell,wood,-1.4,height+.788,-.46,.385,1.8,.407)
    }
  }
  building(stops[0],1,'#ffca76','#d65f43',0)
  building(stops[1],2,'#e4906c','#427c81',1)
  building(stops[2],3,'#79c1bd','#265e78',2)
  const penthouse=group(root,2.61,4.82,-4.45)
  box(penthouse,'#41778f',0,.85,0,4.21,1.72,3.44,.08)
  for(let i=-2;i<=2;i++)box(penthouse,'#b7e3dc',i*.785,.86,1.73,.66,1.31,.112)
  box(penthouse,cream,0,1.83,0,4.55,.23,3.72)
  const garden=group(root,7.4,0,-4.29)
  tube(garden,sea,0,.144,0,1.4,.32)
  tube(garden,'#86dfee',0,.324,0,1.23,.074)
  tube(garden,cream,0,.78,0,.169,1.42)
  tube(garden,cream,0,1.33,0,.42,.22,1.48)
  const jets=Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4
    return {drop:ball(garden,'#b0f4fc',0,0,0,.08,.124,.08),a}
  })
  for(const [x,z,s] of [[-9.6,-2.37,1.1],[-5.1,-2.52,.81],[5.36,-3.4,.93],[9.12,-5.71,1.23],[6.54,-6,.78],[9.39,-2.71,.65]])tree(x,z,s)
  for(let i=0;i<15;i++){
    const x=i*1.4-9.8
    tube(island,wood,x,.018,3.67,.094,1.48)
    tube(island,cream,x,.754,3.67,.106,.094)
    if(i<14)box(island,wood,x+.7,.595,3.67,1.4,.096,.102)
    if(i%3===2){
      tube(island,slate,x,1.11,2.44,.063,2.31)
      ball(island,'!#fff1ad',x,2.26,2.44,.195,.236,.195)
      tube(island,slate,x,2.49,2.44,.269,.186,.33)
      k.glow(root,'#ffc24d',x,2.33,2.44,.98)
    }
    for(let j=0;j<4;j++){
      const sx=x+.29*j
      ball(island,'#419761',sx,.121,3.13,.25,.276,.27)
      ball(island,j%2?'#ff7352':'#fff1b7',sx,.33,3.15,.099)
    }
  }
  for(let i=0;i<3;i++){
    const x=i*6.12-5.93
    box(island,wood,x,.444,2.423,1.83,.095,.52,.024)
    for(const sign of [-1,1])box(island,slate,x+sign*.73,.204,2.423,.119,.44,.458)
    for(let j=0;j<3;j++)box(island,wood,x,.579+j*.147,2.692,1.84,.128,.079)
  }
  batch(island)
  batch(town)
  const carriage=stroller(root,k)
  const person=character(root,kit())
  const kid=character(root,kit())
  function walk(actor:typeof person,state:Snapshot,pose:Pose,offset:number,coat:number,age:number,scale:number){
    const point=route(pose.distance-offset)
    actor.root.position.set(point.x,0,point.z)
    actor.root.rotation.y=point.yaw
    actor.root.scale.setScalar(scale)
    actor.pose({...pose,seconds:pose.seconds+offset,distance:(pose.distance-offset)/scale},coat,
      {...state.look,age,hair:coat%3,guest:true,pushing:false,conversation:false,calling:false})
  }
  const walker=character(root,kit())
  function animate(state:Snapshot,pose:Pose){
    penthouse.visible=state.home||state.awards>=2
    const companion=state.companion
    const distance=pose.seconds*.8+state.season*1.71
    const point=route(distance)
    walker.root.visible=Math.hypot(point.x-pose.x,point.z-pose.z)>2.7
    if(walker.root.visible){
      walker.root.position.set(point.x,0,point.z)
      walker.root.rotation.y=point.yaw
      walker.root.scale.setScalar(.86)
      walker.pose({...pose,distance:distance/.86},2,{age:36,hair:1,skin:1,energy:68,stress:28,joy:65,guest:true})
    }
    person.root.visible=!!companion
    if(companion)walk(person,state,pose,1.24,companion.coat,companion.age,.98)
    carriage.root.visible=state.childAge>=0&&state.childAge<2
    if(carriage.root.visible){
      carriage.root.position.set(pose.x+.81*Math.sin(pose.yaw),0,pose.z+.81*Math.cos(pose.yaw))
      carriage.root.rotation.y=pose.yaw
      carriage.roll(pose.distance)
    }
    kid.root.visible=state.childAge>=2&&state.childAge<18
    if(kid.root.visible)walk(kid,state,pose,-1.12,1,state.childAge,.46+state.childAge*.026)
    for(const {drop,a} of jets){
      const f=(pose.seconds*1.05+a)%1
      drop.position.set(f*Math.sin(a),1.48+f*1.32-2.46*f*f,f*Math.cos(a))
    }
  }
  return {root,animate}
}
