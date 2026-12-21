import {OrthographicCamera} from 'three'
import {vec} from './shapes.ts'
export const modes=['Toàn cảnh','Bám theo','Bàn học','Đối chiếu']
export function camera(){
  const cam=new OrthographicCamera(-5,5,4,-4,.1,80)
  function frame(width:number,height:number,mode:number,x:number,street:boolean,angle:number,zoom:number,footer:number,top:number,z:number,working:boolean){
    const use=Math.max(100,height-footer-top)
    const ratio=width/use
    const follow=mode===1||mode===3||street
    const target=street?vec(x,1.27,.06):follow?vec(x,1.19,z):mode===2?vec(-1.62,1.12,1.05):vec(0,1.14,0)
    const yaw=street?.18+(angle-.647)*.45:mode===2?angle-.26:angle
    const v=street?(mode===0?6.29:4.1):follow?4.84:mode===2?4.47:10.45
    if(mode===4){
      target.set(x*.72,1.1,z*.54-1.45)
    }
    const half=mode===4?Math.max(10.45,12/ratio)/2/zoom:Math.max(v,(follow?5:mode===2?5.46:13.8)/ratio)/2/zoom
    cam.left=-half*ratio
    cam.right=half*ratio
    cam.top=half*(1+2*top/use)
    cam.bottom=-half*(1+2*footer/use)
    cam.position.copy(target).add(vec(Math.sin(yaw)*13,mode===4?9.6:street?(working?5.33:4.65):mode===2?7.35:8.62,Math.cos(yaw)*13))
    cam.lookAt(target)
    cam.updateProjectionMatrix()
    return cam
  }
  return {cam,frame}
}
