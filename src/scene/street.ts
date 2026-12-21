import * as T from 'three'
import {group,type Kit} from './shapes.ts'
export function street(parent:T.Group,k:Kit){
  const root=group(parent),staticSet=group(root)
  const {box,ball,tube,shade,glow}=k
  function b(c:string,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
    return box(staticSet,c,x,y,z,w,h,d,r)
  }
  const wood='#955236',white='#fff1cb',dark='#364a5b',teal='#148374'
  b('#e4ba84',0,-.638,0,16.57,.62,7.61,.245)
  b(dark,0,-.204,0,16,.384,7,.09)
  b('#f4c08d',0,-.085,-.84,16,.17,5.15)
  const clock=tideHands()
  function tideHands(){
    const pivot=group(root,0,3.544,-1.205)
    const hour=group(pivot),minute=group(pivot)
    box(hour,white,0,.099,0,.042,.233,.04,.014)
    box(minute,white,0,.153,0,.032,.322,.038,.01)
    ball(pivot,'#e98a48',0,0,.04,.057)
    return (time:number)=>{
      hour.rotation.z=-Math.PI*time/360
      minute.rotation.z=-Math.PI*time/30
    }
  }
  for(let i=-7;i<=7;i++){
    b(white,i,.006,2.678,.58,.012,.085)
    b('#d59976',i,.006,.514,.018,.012,2.37)
    for(const j of [0,1])b(j%2?'#ebddd0':'#fff2d1',i+j*.5,.027,1.705,.49,.08,.13,.012)
  }
  for(const z of [.77,-.19])b('#d59976',0,.005,z,15.99,.011,.018)
  for(let i=-1;i<=1;i++){
    const x=i*5.1
    b(['#ffd491','#92d6ca','#ffb46e'][i+1],x,1.722,-2.457,4.92,3.464,1.98,.046)
    b('#b4503a',x,3.491,-2.398,5.12,.2,2.316,.038)
    for(let m=0;m<18;m++)b(m%2?'#ce6441':'#cf6043',x-2.38+m*.28,3.57,-2.4,.31,.172,2.33,.076)
    b('#a95231',x,3.28,-1.39,5.04,.084,.21,.018)
    b(white,x,.181,-1.376,4.92,.317,.22,.028)
    b(i===0?dark:wood,x,1.217,-1.435,1.245,2.434,.135)
    b('#66372d',x,1.156,-1.33,1.08,2.316,.094,.021)
    b('#49707c',x,1.67,-1.274,.88,1.026,.044,.012)
    b('#c68152',x,.625,-1.274,.88,.81,.044,.012)
    ball(staticSet,'#ffd073',x+.423,1.041,-1.168,.061)
    for(const s of [-1,1]){
      b(white,x+s*1.54,1.669,-1.432,1.264,1.53,.16)
      for(const t of [-1,1])b('!#ffc36e',x+s*1.54+t*.285,1.681,-1.342,.51,1.391,.02)
      b(white,x+s*1.54,1.874,-1.303,1.19,.055,.052)
      b(wood,x+s*1.54,.861,-1.251,1.421,.118,.448,.046)
      for(let j=0;j<4;j++){
        const offset=x+s*1.54-.413+j*.28
        b(['#d57547','#68a8a1','#e7a441','#8a5755'][j],offset,1.049,-1.291,.192,.27+.057*Math.cos(j),.104,.029)
        b(white,offset,1.053,-1.223,.134,.057,.024,.005)
      }
      if(i<1){
        b('#af563b',x+s*1.54,.777,-1.05,1.27,.277,.279,.034)
        for(let j=0;j<6;j++){
          const offset=x+s*1.54-.5+j*.2
          ball(staticSet,j%2?'#338452':'#6cab48',offset,.972,-1.036,.157,.179,.173)
          ball(staticSet,j%2?'#ff6e47':'#fff7d7',offset,.947,-.898,.072)
        }
      }
    }
    for(let m=0;m<13;m++){
      const color=m%2?white:i===1?'#de5139':teal
      b(color,x-2.125+m*.355,2.717,-.994,.36,.175,1.127,.044).rotation.x=.27
      b(color,x-2.125+m*.355,2.49,-.457,.35,.235,.152,.069)
      if(m%2===1){
        ball(staticSet,'!#fff3c1',x-2.125+m*.355,2.36,-.584,.053,.074,.053)
        glow(root,'#ffb446',x-2.125+m*.355,2.333,-.526,.47)
      }
    }
    if(i===0){
      b(white,x,3.533,-1.442,1.339,1.339,.215,.06).rotation.z=Math.PI/4
      const clock=tube(staticSet,dark,x,3.544,-1.284,.431,.094)
      clock.rotation.x=Math.PI/2
    }else{
      const sign=group(staticSet,x,3.18,-1.12)
      box(sign,i===1?'#31605a':'#9c4531',0,0,0,1.21,.648,.185,.065)
      if(i===1){
        tube(sign,white,0,-.023,.107,.142,.22,1.34)
        const loop=new T.Mesh(new T.TorusGeometry(.082,.022,6,16),new T.MeshStandardMaterial({color:white}))
        loop.position.set(.175,-.019,.154)
        sign.add(loop)
        box(sign,white,0,-.162,.123,.492,.036,.098)
        for(const x of [-.08,.014,.1])box(sign,white,x,.177,.135,.021,.101,.042).rotation.z=.23
      }else{
        for(const i of [-1,1])box(sign,white,i*.117,0,.116,.225,.32,.061,.012).rotation.z=.21*i
      }
    }
  }
  for(const x of [-7.51,-2.519,2.5,7.53]){
    tube(staticSet,wood,x,.829,-.734,.117,1.68)
    shade(root,x,.018,-.734,1.9,1.46)
    tube(staticSet,'#b96044',x,.206,-.734,.233,.391,1.32)
    tube(staticSet,'#883e27',x,.409,-.734,.326,.091)
    for(let j=0;j<7;j++){
      ball(staticSet,['#71ad4c','#3f9664','#398254'][j%3],x+.389*Math.sin(2.4*j),1.874+.343*Math.cos(2*j),-.731+.33*Math.cos(2.4*j),.354,.39,.391)
    }
    for(const side of [-1,1]){
      ball(staticSet,side===1?'#759749':'#528261',x+side*.213,2+side*.278,-.706,.583,.699,.636)
    }
  }
  b(wood,5.1,.469,.763,3.86,.941,.704,.066).userData.action='why'
  shade(root,5.12,.021,.832,5.64,1.75,.44)
  b(white,5.1,.984,.763,4,.122,.813,.042)
  for(let j=0;j<9;j++)b(teal,3.4+j*.43,.511,1.119,.32,.846,.058)
  b(dark,6.328,1.364,.798,.781,.652,.499,.046)
  b('#788996',6.328,1.479,1.052,.628,.203,.034)
  for(let i=0;i<3;i++){
    const x=4.016+i*.313
    tube(staticSet,white,x,1.179,.856,.083,.254,1.29)
    tube(staticSet,teal,x,1.171,.856,.096,.084,1.11)
    tube(staticSet,wood,x,1.306,.856,.095,.012)
  }
  const vapor=Array.from({length:4},()=>ball(root,'!#fff0db',0,0,0,.015,.06,.021))
  tube(staticSet,white,5.473,1.163,.859,.239,.042)
  for(let i=0;i<3;i++)ball(staticSet,'#cf7633',5.473+.096*(i-1),1.258,.883,.078,.069+.033*(i%2),.109)
  const lamp=new T.PointLight(0xffb459,1.2,5,1.65)
  lamp.position.set(5.2,2.43,.66)
  root.add(lamp)
  for(let j=0;j<4;j++){
    const x=6.13+j*.136
    b('#eee9c2',x,1.478,1.072,.062,.114,.027)
  }
  const posts=group(root)
  for(let i=0;i<=20;i++){
    const x=-8+i*.8
    tube(posts,wood,x,-.607,3.545,.083,.916)
    tube(posts,white,x,-.148,3.545,.089,.059)
  }
  k.batch(posts)
  const vehicle=group(root)
  box(vehicle,'#ed6244',0,.42,0,2.491,.517,.989,.139)
  box(vehicle,'#ffe08d',0,.895,0,1.819,.565,.972,.163)
  for(const i of [-1,1])box(vehicle,dark,i*.417,.908,.489,.719,.371,.051,.025)
  const wheels=[-1,1].map(i=>{
    const wheel=group(vehicle,i*.739,.281,.483)
    tube(wheel,dark,0,0,0,.274,.127).rotation.x=Math.PI/2
    tube(wheel,white,0,0,.088,.157,.062).rotation.x=Math.PI/2
    box(wheel,wood,0,0,.126,.205,.065,.011)
    return wheel
  })
  k.batch(staticSet)
  return {root,drive:(seconds:number,minute:number,daylight:number)=>{
    const cycle=seconds%34
    const travel=cycle<17?cycle:34-cycle
    const x=travel*.76-6.46
    vehicle.position.set(x,.001,2.49)
    for(const wheel of wheels)wheel.rotation.z=-x/.274
    clock(minute)
    lamp.intensity=.53+.85*(1-daylight)
    vapor.forEach((puff,i)=>{
      const f=(seconds*.69+i*.25)%1
      puff.position.set(4.65+.046*Math.sin(7*f+seconds),1.331+f*.305,.856)
      puff.scale.set(.021*(1-f),.052*(1-f),.022*(1-f))
    })
  }}
}
