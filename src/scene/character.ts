import * as T from 'three'
import {group,vec,type Kit} from './shapes.ts'
import {outfits,type Pose} from './routine.ts'
import {blend,elbow,stride} from './kinematics.ts'

export function character(parent:T.Group,k:Kit){
  const {ball,box,tube,glow}=k
  const root=group(parent),hips=group(root),body=group(hips),neck=group(body,0,.56),head=group(neck,0,.29)
  const hair='#302138',skin='#ffb38c',sleeve='#ff723e',jeans='#384369',shoe='#fff0d1'
  const shade=glow(root,'#211229',0,.012,0,1.6,true)
  ball(hips,jeans,0,0,0,.25,.17,.22)
  box(body,sleeve,0,.29,0,.57,.61,.49,.19)
  ball(body,'#df4e31',0,.49,-.17,.34,.18,.23)
  tube(neck,skin,0,.02,0,.132,.23)
  ball(head,skin,0,.03,.04,.374,.366,.359)
  ball(head,hair,0,.152,-.045,.425,.405,.409)
  for(let i=-2;i<=2;i++){
    ball(head,hair,i*.138,.286-.039*i*i,.224,.155,.131,.16).rotation.z=.4
  }
  ball(head,hair,.08,.52,-.065,.114,.139,.106).rotation.z=.75
  ball(head,skin,0,-.02,.384,.045,.036,.036)
  const band=new T.Mesh(new T.TorusGeometry(.411,.04,10,40,Math.PI),new T.MeshStandardMaterial({color:'#ffcc74'}))
  band.position.set(0,.178,-.04)
  head.add(band)
  const up=vec(0,1,0)
  function limb(anchor:T.Group,c:string,width:number,size:number,lower:number,isLeg:boolean){
    const start=group(anchor),joint=group(start),tip=group(joint)
    const first=tube(start,c,0,0,0,width,1,.92),second=tube(joint,c,0,0,0,width*.91,1,.84)
    ball(start,c,0,0,0,width)
    ball(joint,c,0,0,0,width*.92)
    if(isLeg){
      box(tip,shoe,0,-.03,.047,.188,.14,.315,.065)
      box(tip,'#d77c5f',0,-.083,.047,.194,.045,.321,.02)
    }else ball(tip,skin,0,0,0,.078,.072,.086)
    function segment(part:T.Mesh,delta:T.Vector3){
      part.position.copy(delta).multiplyScalar(.5)
      part.scale.y=delta.length()
      part.quaternion.setFromUnitVectors(up,delta.normalize())
    }
    return (from:T.Vector3,to:T.Vector3,pole:T.Vector3,roll=0)=>{
      tip.rotation.x=roll
      const result=elbow(from,to,pole,size,lower)
      start.position.copy(from)
      joint.position.copy(result.joint).sub(from)
      tip.position.copy(result.tip).sub(result.joint)
      segment(first,joint.position.clone())
      segment(second,tip.position.clone())
    }
  }
  const lips=ball(head,'#913e37',0,-.095,.381,.048,.024,.012)
  const smile=group(head,0,-.099,.379)
  for(const sign of [-1,1]){
    k.line(smile,'#9a4536',vec(0,-.011,0),vec(.049*sign,.006,-.004),.009)
    k.line(body,'#ffedc7',vec(sign*.078,.505,.225),vec(sign*.096,.302,.26),.012)
    ball(body,shoe,sign*.096,.296,.257,.019)
  }
  box(body,'#f7c064',0,.155,.24,.278,.119,.042,.02)
  const apron=group(body)
  box(apron,'#1c736c',0,.214,.26,.423,.452,.045,.018)
  for(const side of [-1,1])k.line(apron,'#1c736c',vec(.13*side,.396,.25),vec(.183*side,.573,.135),.032)
  box(apron,shoe,0,.33,.29,.168,.081,.018,.008)
  const pages=group(root)
  for(const side of [-1,1]){
    const sheet=group(pages)
    sheet.rotation.y=-.37*side
    box(sheet,'#235586',side*.159,0,0,.33,.392,.025,.011)
    box(sheet,'#fff1c5',side*.16,.006,-.024,.306,.358,.038,.008)
    if(side===1){
      ball(sheet,'#ffbc51',.169,.039,.015,.084,.084,.01)
      box(sheet,shoe,.171,-.096,.015,.165,.017,.01)
    }
  }
  k.batch(pages)
  const eyes=group(head)
  const phones=group(head)
  phones.add(band)
  const bun=group(head)
  ball(bun,hair,0,.49,-.32,.23,.238,.221)
  tube(bun,'#ffbe60',0,.39,-.32,.222,.069)
  const curls=group(head)
  for(const side of [-1,1]){
    for(let i=0;i<4;i++)ball(curls,hair,side*(.34+.01*i),.11-i*.11,-.038,.12,.157,.208)
    ball(curls,'#ffbf42',side*.384,.249,.253,.056,.059,.045)
  }
  const sides=[-1,1].map(side=>{
    ball(eyes,'#261d2e',side*.154,.025,.362,.044,.066,.035)
    ball(eyes,'#fff7ed',side*.154-.009,.043,.394,.014)
    ball(head,'#38283a',side*.154,.119,.342,.055,.013,.016).rotation.z=side*.12
    ball(head,'#ec805f',side*.217,-.051,.326,.047,.024,.013)
    ball(phones,'#172343',side*.387,.024,-.015,.096,.175,.151)
    ball(phones,'#ffc15e',side*.44,.024,-.015,.074,.144,.125)
    ball(phones,'#fff1c9',side*.505,.04,-.012,.018,.067,.066)
    return {side,arm:limb(root,sleeve,.105,.322,.315,false),leg:limb(root,jeans,.115,.426,.42,true)}
  })
  const dyes=new Map<string,T.MeshStandardMaterial>()
  root.traverse(obj=>{
    if(obj instanceof T.Mesh&&obj.material instanceof T.MeshStandardMaterial){
      const hex='#'+obj.material.color.getHexString()
      if(hex===hair||hex===skin||hex===sleeve||hex==='#df4e31')dyes.set(hex,obj.material)
    }
  })
  const phone=group(root)
  box(phone,'#283349',0,0,0,.06,.317,.167,.028)
  box(phone,'#4ba991',.032,0,0,.017,.303,.157,.008)
  ball(phone,'#213954',.044,.099,.042,.017,.035,.035)
  const mug=group(root)
  tube(mug,'#287d76',0,0,0,.09,.184,1.18)
  tube(mug,'#57332a',0,.093,0,.091,.005)
  ball(mug,'#fff8d2',0,.094,0,.058,.004,.052)
  k.batch(mug)
  const glasses=group(head)
  for(const side of [-1,1]){
    const ring=new T.Mesh(new T.TorusGeometry(.121,.012,6,24),new T.MeshStandardMaterial({color:'#624540'}))
    ring.position.set(.154*side,.028,.402)
    glasses.add(ring)
    k.line(glasses,'#765142',vec(.266*side,.046,.41),vec(.38*side,.043,.094),.012)
  }
  k.line(glasses,'#765142',vec(-.047,.054,.406),vec(.047,.054,.406),.012)
  const silver=new T.Color('#d6d0c9')
  function pose(state:Pose,look:number,person?:{hair:number,skin:number,age:number,energy:number,stress:number,joy:number,guest:boolean,calling?:boolean,pushing?:boolean,conversation?:boolean,drawing?:boolean,tension?:number}){
    const strain=person?Math.max(0,(person.stress-person.energy*.6)/100):0
    glasses.visible=!!person&&person.age>=48&&!state.sleeping
    phones.visible=!person?.guest&&!person?.calling&&!glasses.visible&&!state.sleeping
    phone.visible=!!person?.calling
    bun.visible=person?.hair===1
    curls.visible=person?.hair===2
    if(person){
      dyes.get(skin)?.color.set(['#ffb38c','#d98854','#925237'][person.skin])
      dyes.get(hair)?.color.set(['#302138','#542f2c','#7d4128'][person.hair]).lerp(
        silver,Math.max(0,Math.min(1,(person.age-42)/32)))
    }
    const {sit,walking,working,distance,seconds,sleeping,readingWeight}=state
    const phase=seconds*3.4
    const breath=Math.sin(seconds*2.07)
    const beat=seconds%13
    const lookUp=blend((beat-3)/.8)-blend((beat-5.6)/.88)
    const stretch=blend((beat-8)/1.12)-blend((beat-10.3)/1.43)
    const idle=walking||working||sleeping?0:1
    const relax=idle*sit*stretch
    const talking=!!person?.conversation
    const speaking=talking&&Math.sin(seconds*Math.PI/3.25)>0
    const glance=person?.drawing?.5+.5*Math.cos(seconds*1.48):0
    const hesitant=(person?.tension??0)/100
    lips.visible=speaking
    lips.scale.y=.024*(1+.5*Math.sin(17*seconds))
    const wave=person?.calling||talking?0:idle*lookUp*(1-readingWeight)*(1-strain)
    const workCycle=(1-Math.cos(seconds*1.7))*.5
    const strideAngle=2*Math.PI*distance/.66
    const bob=walking?.022*Math.cos(2*strideAngle):.011*breath
    const y=.896-.327*sit+bob
    eyes.scale.y=sleeping?.06:Math.max(.07,Math.min(1,Math.abs((seconds%4.81)-.92)*14,1-relax*.91))
    eyes.position.y=(1-eyes.scale.y)*.024
    smile.scale.y=(person&&person.joy<45?-.69:1+wave+.45*stretch)
    if(person&&state.outdoor&&!working&&!walking)smile.scale.y+=.43*Math.sin(11*seconds)*Math.max(0,Math.sin(seconds*.967))
    hips.position.set(walking?.025*Math.sin(strideAngle):0,y,0)
    body.rotation.x=strain*.14+.091*sit+.026*breath-.248*relax+(working?.13*workCycle:0)
    body.rotation.y=walking?.114*Math.sin(strideAngle):working?.26*Math.sin(seconds*1.7):wave*.27
    head.scale.setScalar(1.13)
    head.rotation.x=strain*.18+.14*sit+.035*Math.cos(phase*.85)-.21*wave+.24*readingWeight+(working?.159:0)
    head.rotation.y=.077*Math.sin(phase*.5)+.45*wave-(working?.29*Math.cos(seconds*1.7):0)
    head.rotation.z=.073*Math.sin(seconds*1.07)+.125*wave
    if(talking){
      head.rotation.y+=(person?.guest?-1:1)*(.32-.33*hesitant)
      head.rotation.x+=glance*.43+(speaking?.044:.1)*Math.sin(4*seconds)+hesitant*.19
      eyes.position.x=.022*Math.cos(1.2*seconds)
    }else eyes.position.x=0
    if(sleeping)head.rotation.set(.18,.81,.065)
    shade.visible=sit<.8&&!sleeping
    apron.visible=working
    pages.visible=readingWeight>0
    pages.position.set(.03*Math.sin(seconds*.7),1.146+.026*breath,.452)
    pages.rotation.x=-.42+.055*Math.sin(seconds*1.17)
    pages.scale.setScalar(readingWeight)
    mug.visible=working
    mug.position.set(.209-.395*workCycle,1.15+.24*Math.sin(Math.PI*workCycle),.485)
    for(const {side,arm,leg} of sides){
      const gait=stride(distance,side)
      const swing=walking?gait.swing:0
      const ankle=vec(.15*side,.105+(walking?gait.lift:0),walking?gait.forward:0)
      ankle.z+=sit*.43
      leg(vec(.132*side+hips.position.x,y,0),ankle,vec(.12*side,0,1),walking?gait.roll:0)
      const wrist=vec(side*.33,y-.121+.084*swing*swing,.078+.245*swing)
      const reach=vec(.143*side+.045*Math.cos(seconds*3),1.022+.028*Math.sin(phase*4+side),.564+.036*Math.sin(phase+side))
      wrist.lerp(reach,sit)
      if(person&&state.outdoor&&!working&&!walking&&side===-1){
        const gesture=(talking&&!speaking?.15:1)*Math.max(0,Math.sin(seconds*.967))
        wrist.lerp(vec(-.33,y+.33+.07*Math.cos(5*seconds),.48),gesture)
      }
      if(talking&&side===(person?.guest?-1:1)){
        const extend=person?.drawing?glance:Math.max(0,Math.cos(seconds*.97))**2
        wrist.lerp(vec(.16*side,1.08,.51),extend)
      }
      if(working)wrist.set(mug.position.x+side*.125,mug.position.y-.014,mug.position.z)
      if(state.reading)wrist.lerp(vec(pages.position.x+side*.283,pages.position.y-.055,.538),readingWeight)
      wrist.lerp(vec(side*.48,y+.95,.14),relax)
      if(side===1)wrist.lerp(vec(.56+.085*Math.sin(seconds*9),y+.688,.32),wave)
      if(person?.pushing&&walking)wrist.set(.264*side,.97,.5)
      if(person?.calling&&side===1){
        const ear=vec(.446,.02,.043)
        head.localToWorld(ear)
        root.worldToLocal(ear)
        phone.position.copy(ear)
        phone.rotation.copy(head.rotation)
        wrist.copy(ear).add(vec(.03,-.09,.028))
      }
      arm(vec(.261*side+hips.position.x,y+.446,sit*.05-.112*relax-.26*side*Math.sin(body.rotation.y)),
        wrist,vec(side*.42,-1,-.21))
    }
    const fabric=outfits[look]??outfits[0]
    dyes.get(sleeve)?.color.set(fabric.coat)
    dyes.get('#df4e31')?.color.set(fabric.hood)
  }
  return {root,pose}
}
