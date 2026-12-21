import type * as T from 'three'
import {group,vec,type Kit} from './shapes.ts'

export function promenade(parent:T.Group,k:Kit){
  const root=group(parent)
  const {ball,box,tube,line}=k
  const tile=group(root)
  const w=15.18
  const teal='#285256',wood='#a46642',white='#fff0c7'
  box(tile,wood,0,-.35,0,w,.684,3.702)
  for(let i=0;i<46;i++)box(tile,i%4?'#d99b60':'#e6ad74',-w/2+(i+.5)*.33,-.013,0,.321,.029,3.671)
  for(const side of [-1,1]){
    for(let j=0;j<10;j++){
      const x=(j-5)*w/10
      const z=side*1.761
      tube(tile,wood,x,-.156,z,.091,1.456)
      tube(tile,white,x,.5,z,.098,.102)
      for(let m=0;m<6;m++){
        const at=(i:number)=>vec(x+i*w/60,.411-.171*Math.sin(i*Math.PI/6),z)
        line(tile,white,at(m),at(m+1),.024)
      }
    }
  }
  for(const x of [-5.02,0,5.02]){
    tube(tile,teal,x,1.37,-1.535,.068,2.74)
    tube(tile,teal,x,.322,-1.535,.15,.653,.65)
    tube(tile,teal,x,2.52,-1.535,.221,.111)
    tube(tile,'!#ffedac',x,2.816,-1.535,.181,.484,1.49)
    tube(tile,teal,x,3.146,-1.535,.364,.219,.16)
    ball(tile,teal,x,3.289,-1.535,.068)
    for(const side of [-1,1]){
      const px=x+side*.512
      tube(tile,'#b65430',px,.28,-1.232,.229,.56,1.5)
      for(let j=0;j<9;j++){
        const dx=.219*Math.sin(2.4*j),dz=.2*Math.cos(2.4*j)
        ball(tile,j%2?'#409471':'#74ac49',px+dx,.623,-1.232+dz,.151,.246,.147)
        ball(tile,j%3?'#ff7656':white,px+dx,.863-.053*(j%3),-1.232+dz,.077)
      }
    }
  }
  for(let i=0;i<30;i++){
    const x=(i-15)*w/30
    const at=(u:number)=>vec(u,2.73-.47*Math.abs(Math.sin(Math.PI*u*3/w)),-1.536)
    line(tile,teal,at(x),at(x+w/30),.014)
    if(i%10)ball(tile,['!#ffe795','#ef7157','#38bbb7'][i%3],x,at(x).y-.139,-1.536,.084,.134,.087)
  }
  for(const x of [-2.45,2.45]){
    for(const sign of [-1,1]){
      box(tile,teal,x+sign*.712,.29,-1.2,.082,.58,.442)
      box(tile,teal,x+sign*.712,.619,-1.447,.085,.878,.091)
    }
    for(let i=0;i<3;i++){
      box(tile,'#be6748',x,.546,-1.39+.191*i,1.81,.082,.178)
      box(tile,'#da8354',x,.651+.164*i,-1.405,1.81,.14,.076)
    }
  }
  // Opposite shore and apartment lights.
  for(let j=0;j<5;j++){
    const x=(j-2)*w/5
    const h=1.79+.263*(j*7%4)
    box(tile,'#cda67c',x,-.51,-6.572,w/5,1.03,4.6)
    box(tile,['#de905a','#88c7ae','#f8d38e'][j%3],x,h/2,-6.86,2.949,h,3)
    box(tile,wood,x,h,-6.86,3.002,.242,3.31,.08)
    for(const dx of [-.92,0,.92]){
      box(tile,white,x+dx,h-1.028,-5.328,.684,1.121,.132)
      box(tile,'!#ffcb76',x+dx,h-1.028,-5.22,.534,.991,.055)
      box(tile,wood,x+dx,h-1.028,-5.166,.041,.994,.054)
    }
  }
  k.batch(tile)
  for(const sign of [-1,1]){
    const copy=tile.clone()
    copy.position.x=sign*w
    root.add(copy)
  }
  return root
}
