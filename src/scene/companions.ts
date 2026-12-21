import * as T from 'three'
import {group,vec,type Kit} from './shapes.ts'

export function kitten(parent:T.Group,k:Kit){
  const {ball,line}=k
  const site=group(parent,2.68,1.025,-.18)
  site.rotation.y=-.28
  const coat='#e58c42',cream='#fff3d9',stripe='#ad572b'
  const fur=group(site)
  ball(fur,coat,.019,.194,-.083,.51,.25,.365)
  ball(fur,cream,-.064,.114,.128,.381,.121,.203)
  for(let i=-1;i<=1;i++){
    const x=i*.131
    ball(fur,stripe,x+.064,.38-.018*i*i,-.182,.043,.054,.153).rotation.x=.38
  }
  const tail=group(fur,.39,.153,-.071)
  for(let i=0;i<19;i++){
    const a=i*.104
    ball(tail,i>15?cream:i%5===0?stripe:coat,.14*Math.sin(a)-.34*(1-Math.cos(a)),.017*Math.sin(a),.405*Math.sin(a),.091)
  }
  k.batch(tail)
  const head=group(fur,-.298,.256,.116)
  head.rotation.y=.51
  ball(head,coat,0,0,0,.253,.219,.229)
  for(const s of [-1,1]){
    const ear=new T.Mesh(new T.ConeGeometry(.123,.222,4),new T.MeshStandardMaterial({color:coat}))
    ear.position.set(.157*s,.17,0)
    ear.rotation.z=-s*.31
    head.add(ear)
    ball(head,'#ffaf9b',s*.168,.179,.072,.056,.074,.024).rotation.z=-s*.31
    ball(head,cream,s*.058,-.061,.203,.081,.057,.049)
    ball(head,cream,s*.119,-.179,.122,.089,.061,.108)
    line(head,'#543223',vec(.069*s,.013,.222),vec(.104*s,.002,.211),.012)
    line(head,'#543223',vec(.104*s,.002,.211),vec(.142*s,.02,.187),.012)
  }
  ball(head,'#7b4947',0,-.032,.252,.022,.016,.012)
  const eyes=group(head)
  for(const s of [-1,1]){
    ball(eyes,'#412332',.098*s,.025,.216,.031,.044,.021)
    ball(eyes,'#fff3da',.098*s-.005,.042,.233,.011)
    for(const row of [-1,1])line(head,cream,vec(.115*s,-.045,.206),vec(.312*s,-.041+row*.035,.204),.005)
  }
  site.userData.action='pet'
  return (time:number,awake:boolean)=>{
    const lift=awake?.5+.5*Math.sin(.75*time):0
    head.position.y=.256+lift*.068
    head.rotation.y=.53+.38*lift
    eyes.visible=lift>.34
    
    fur.scale.y=1+.04*Math.sin(time*2.15)
    tail.rotation.y=(.118+.63*lift)*Math.sin(time*.84)
    head.rotation.z=-.136+.018*Math.sin(time*2.15)
  }
}
export function tideClock(parent:T.Group,k:Kit){
  const {tube,box,ball}=k
  const clock=group(parent,-3.605,2.17,-1.367)
  clock.rotation.y=Math.PI/2
  tube(clock,'#466576',0,0,0,.453,.092).rotation.x=Math.PI/2
  tube(clock,'#fff7d9',0,0,.053,.401,.037).rotation.x=Math.PI/2
  for(let i=0;i<12;i++){
    const a=Math.PI*i/6
    box(clock,'#936148',Math.sin(a)*.338,Math.cos(a)*.338,.077,.031,.065,.012).rotation.z=-a
  }
  const hour=group(clock),minute=group(clock)
  box(hour,'#374d66',0,.093,.096,.037,.226,.016,.007)
  box(minute,'#374d66',0,.127,.106,.022,.283,.019,.008)
  ball(clock,'#d46339',0,0,.126,.044)
  return (localMinute:number)=>{
    hour.rotation.z=-Math.PI*localMinute/360
    minute.rotation.z=-Math.PI*localMinute/30
  }
}
