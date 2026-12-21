import {group,vec,kit,type Kit} from './shapes.ts'
import {character} from './character.ts'
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,DoubleSide} from 'three'
import type {Group} from 'three'
import type {Snapshot} from './lifePose.ts'
import type {Pose} from './routine.ts'

// A small café on stilts, with separate rigs for each side of the conversation.
export function pierCafe(parent:Group,k:Kit){
  const root=group(parent),deck=group(root)
  const friend=character(root,kit())
  const {line,tube,ball,box,glow,shade}=k
  const teak='#985137',rim='#ffdc98',mint='#2a9485'
  for(let i=0;i<16;i++){
    box(deck,['#df925d','#eca369','#edaa72'][i%3],0,-.081,(i-7.5)*.289,9.5,.16,.284,.014)
  }
  for(let i=-2;i<=2;i++){
    const x=i*2.26
    tube(deck,teak,x,-.24,-2,.112,2.22)
    tube(deck,rim,x,.862,-2,.13,.095)
    for(let j=0;j<3;j++)tube(deck,'#fce5c1',x,.6-.05*j,-2,.125,.042)
    if(i===2)continue
    const rope=(u:number)=>vec(x+2.26*u,.63-.28*Math.sin(u*Math.PI),-2)
    for(let j=0;j<10;j++)line(deck,rim,rope(j/10),rope((j+1)/10),.028)
  }
  for(const sign of [-1,1]){
    tube(deck,teak,sign*3.36,1.28,-1.78,.073,3.76)
    tube(deck,rim,sign*3.36,3.13,-1.78,.105,.145)
    const pot=group(deck,sign*2.35,0,.61*sign)
    shade(pot,0,.008,0,1.36,.98)
    tube(pot,mint,0,.217,0,.264,.438,1.32)
    tube(pot,'#fed888',0,.396,0,.36,.063)
    for(let j=0;j<13;j++){
      const a=j*2.4
      const end=vec(.36*Math.sin(a),.81+.093*(j%4),.37*Math.cos(a))
      const leaf=ball(pot,['#5ba047','#308954','#7abc5c'][j%3],end.x*.67,end.y-.21,end.z*.67,.126,.32,.108)
      leaf.quaternion.setFromUnitVectors(vec(0,1),end.clone().sub(vec(0,.37,0)).normalize())
      if(j%2)continue
      for(let m=0;m<5;m++){
        const b=m*Math.PI*2/5
        ball(pot,j%4?'#ff7452':'#fffadf',end.x+.093*Math.sin(b),end.y+.05*Math.cos(b),end.z+.073*Math.cos(b),.083,.071,.078)
      }
      ball(pot,'#ffbd39',end.x,end.y+.03,end.z+.038,.064)
    }
  }
  const cord=(f:number)=>vec(3.36*f,2.47+.59*f*f,-1.78)
  for(let i=-8;i<=8;i++){
    const a=cord(i/8)
    if(i<8)line(deck,'#493c45',a,cord((i+1)/8),.014)
    tube(deck,teak,a.x,a.y-.061,a.z,.026,.122)
    ball(deck,i%2?'!#fff7cc':'!#ffcc85',a.x,a.y-.156,a.z,.071,.086,.071)
    glow(root,'#ffb654',a.x,a.y-.156,a.z,.77)
  }
  const table=group(deck,0,0,.27)
  shade(table,0,.009,0,1.74,1.33)
  tube(table,teak,0,.39,0,.104,.78)
  tube(table,teak,0,.048,0,.362,.093)
  tube(table,mint,0,.797,0,.603,.129)
  tube(table,'#ffe4ac',0,.857,0,.622,.072)
  for(const sign of [-1,1]){
    const cup=group(table,sign*.32,.9,.02)
    tube(cup,'#fff6db',0,.024,0,.166,.036)
    tube(cup,sign===1?'#ff8667':'#33b59a',0,.146,0,.094,.225,1.25)
    tube(cup,'#ffe7bf',0,.262,0,.119,.022)
    tube(cup,'#a9653a',0,.276,0,.104,.01)
    line(cup,'#fff6db',vec(0,.264,0),vec(.06*sign,.443,-.017),.015)
    ball(cup,'#ffb327',-.084,.287,0,.061,.061,.02)
  }
  const sketch=group(root,0,0,.27)
  box(sketch,'#277592',.02,.926,.33,.49,.053,.29,.017).rotation.y=.15
  box(sketch,'#fff7d2',.02,.96,.33,.434,.016,.262,.004).rotation.y=.15
  line(sketch,'#c35643',vec(-.148,.99,.35),vec(.158,.99,.272),.015)
  for(let i=0;i<4;i++){
    box(sketch,i%2?'#ef984b':'#348b85',-.13+.08*i,.974,.30,.056,.008,.078,.003)
  }
  k.batch(sketch)
  k.batch(deck)
  const sail=group(root,0,-.83,-6.7)
  ball(sail,'#f87348',0,.047,0,.66,.204,.293)
  tube(sail,teak,0,.785,0,.016,1.42)
  for(const sign of [-1,1]){
    const surface=new BufferGeometry()
    surface.setAttribute('position',new Float32BufferAttribute([
      .035*sign,.32,0, .61*sign,.32,0, .035*sign,sign===1?1.44:1.21,0
    ],3))
    surface.computeVertexNormals()
    sail.add(new Mesh(surface,new MeshStandardMaterial({color:sign===1?'#fff5d7':'#ffbf55',side:DoubleSide})))
  }
  sail.scale.setScalar(.68)
  k.batch(sail)
  function talk(state:Pose,view:Snapshot){
    const {who,coat,bond,guest,guestAge}=view
    const t=state.seconds
    sketch.visible=view.projectMeeting
    sketch.rotation.y=.18+.7*Math.sin(t*.96)
    sketch.position.x=.15*Math.sin(t*.96)
    sail.position.x=1.29+3.95*Math.sin(.091*t)
    sail.position.y=-.83+.043*Math.cos(1.6*t)
    sail.rotation.z=.066*Math.sin(2*t)
    friend.root.position.set(1.01,0,-.09)
    friend.root.rotation.y=-1.04+.096*Math.cos(t*1.43)
    friend.pose({...state,seconds:t+6.5},guest?.coat??(coat+1+who%3)%4,guest??{
      age:guestAge??25,hair:[1,2,0,1,2][who],skin:who%3,
      energy:75,stress:18,joy:bond,guest:true,conversation:true,drawing:view.projectMeeting,tension:view.tension
    })
  }
  return {root,talk}
}
