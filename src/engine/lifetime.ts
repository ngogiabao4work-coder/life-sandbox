import {schedule,type Terms} from '../domain/conditions.ts'
import type {Bio} from '../domain/biography.ts'
import {chance,encounter,label,type Move,type Situation} from './encounters.ts'
import {processMonth,focus,temperament} from './innerLife.ts'
import {updatePeople,response,remember} from './people.ts'
import {reflect} from './mind.ts'
import {available,clamp,connect,network,phoneOnly} from './relationships.ts'

export type Place='friends'|'desk'|'work'|'walk'|'home'|'phone'
export type Month=Situation & {
  refunds?:{due:number,amount:number}[],contract?:Terms,origin?:number,beforePay?:number,oneTime?:number,childOffset:number,
  earned:number,spent:number,practice:number,load:number,completed:number,
  sleep:number,reply:string,contact:number,place:Place,story:string,
  reasons:string[],last:Move|null,bonus:number,achievements:string[]
}
export const rank=(skill:number)=>['Mới bắt đầu','Có nền tảng','Thành thạo','Vững nghề','Chuyên sâu'][[100,360,900,2000].filter(v=>skill>=v).length]
export function begin(p:Bio,custom:boolean):Month{
  return {n:0,inner:temperament(p),married:p.status==='married',childAt:p.childAge===undefined?-1:0,childOffset:(p.childAge??0)*12,retired:false,unemployed:0,news:[],role:p.role,home:false,mind:{energy:p.energy,stress:p.stress,drive:72,joy:68},ties:network(p),
    earned:0,spent:0,cash:p.savings,skill:0,practice:0,load:0,completed:0,sleep:p.sleep,
    streak:0,studied:0,graduate:false,project:0,reply:'',contact:custom?-1:1,place:custom?'home':'friends',story:'Điểm bắt đầu',
    reasons:[],last:null,bonus:0,achievements:[],custom}
}
export function advance(p:Bio,s:Month,m:Move,revision?:Terms):Month{
  const option=m==='pathA'?0:m==='pathB'?1:-1
  const nextTerms=revision??(option>=0?p.options?.at(option):undefined)
  const contract=nextTerms??s.contract
  const origin=nextTerms?s.n:s.origin
  const timing=schedule(contract??{},s.n+1-(origin??0))
  const active=timing.active?contract:undefined
  if(active?.priority!==undefined)p={...p,priority:active.priority}
  const event=encounter(p,s)
  const n=s.n+1
  // A refund belongs to a paid deposit even if a later decision replaces its contract.
  const refunds=(s.refunds??[]).filter(item=>item.due>n)
  let returned=(s.refunds??[]).reduce((sum,item)=>sum+(item.due===n?item.amount:0),0)
  if(timing.upfront&&contract?.deposit&&contract.refund){
    const due=(origin??0)+contract.refund
    if(due===n)returned+=contract.deposit
    else refunds.push({due,amount:contract.deposit})
  }
  const routes:Partial<Record<Move,number>>={pathA:p.routes[0],pathB:p.routes[1],accept:1,
    exchange:4,travel:4,job:1,graduate:1,leave:3,retire:3,college:0,startup:2}
  const route=routes[m]
  const retired=m==='retire'||s.retired&&(route===undefined||route===5)
  const married=m==='promise'||s.married&&m!=='split'
  const childAt=m==='family'?n:s.childAt
  const childMonths=n-childAt+s.childOffset
  const raising=childAt>=0&&childMonths<216
  const care=raising?(childMonths<60?14:6)*(p.careShare??100)/100:0
  const transit=(active?.commute??0)*(active?.trips??10)/60
  let role=route===undefined||route===5?s.role:route
  const rest=m==='parent'||m==='reflect'||m==='relax'||m==='hobby'||role===3&&(m==='normal'||route===3)
  const extra=m==='work'||m==='freelance'
  const building=['team','build','startup'].includes(m)||route===2
  const studying=m==='study'||m==='retry'||m==='mentor'||route===0
  const reasons:string[]=[]
  let story=label(p,m)
  const socialChoice=option>=0?p.alternatives.at(option)!:''
  const person=/gia đình|bố|mẹ/iu.test(socialChoice)?0:/tình yêu|người yêu/iu.test(socialChoice)&&s.ties[3].known?3:1
  const contacts:Partial<Record<Move,number>>={team:1,care:1,help:0,date:3,accept:2,mentor:2,reunion:1,family:3,promise:3}
  const direct=/^(meet|listen|repair)/.test(m)
  const target=direct?Number(m.at(-1)):route===5?person:contacts[m]??-1
  const remote=(role===4&&target>=0&&target!==4)||!!active?.away&&(target===0||target===3)
  const call=target>=0&&phoneOnly(s.ties[target],target,s.n,event.who,remote)
  const together=target>=0&&!call
  const home=s.home||m==='move'
  const pressure=extra||s.mind.stress>=65
  const excused=p.rules&&(m==='decline'||m==='loss'||m==='surprise')
  const inviter=excused?-1:event.who
  const social=connect(s.ties,s.n,target,inviter,pressure,story,remote)
  const ties=social.ties
  if(m==='care'){
    ties[1].bond=Math.min(100,ties[1].bond+6)
    social.reply='“Tớ đã định bỏ cuộc. May mà có cậu ngồi sửa cùng.”'
  }
  if(m==='split'){
    ties[3].known=false
    ties[3].memory='Đã chia tay'
    ties[3].bond=20
    social.reply=''
  }
  if(excused&&event.who>=0&&ties[event.who].known){
    const tie=ties[event.who]
    tie.memory=m==='decline'?'Đã báo bận trước cuộc hẹn':'Hoãn hẹn vì biến cố'
    remember(tie,n,tie.memory)
    social.reply=m==='decline'?'“Cảm ơn đã báo trước. Mình hẹn dịp khác nhé.”':'“Cứ lo xong chuyện của bạn trước nhé.”'
  }
  const news=updatePeople(p,ties,n,m,target,inviter,i=>chance(p,s.n,900+i*281))
  if(m==='parent')social.support+=8
  if(m==='split'){
    ties[3].trust=Math.min(28,ties[3].trust)
    ties[3].affection=Math.min(35,ties[3].affection)
    remember(ties[3],n,'Chia tay')
  }
  if(target>=0){
    social.reply=response(m,target,ties[target])||social.reply
    if(ties[target].trust<30||ties[target].conflict>50)social.support=Math.min(2,social.support)
    if(m.startsWith('listen'))social.support+=3
    reasons.push((call?'Gọi cho ':'Gặp ')+p.people[target]+' giúp giảm áp lực trong tháng.')
  }
  if(!excused&&target!==event.who&&event.who>=0&&ties[event.who].known&&m!=='split'){
    reasons.push('Bỏ lỡ lời mời của '+p.people[event.who]+'.')
  }
  const streak=extra?s.streak+1:0
  const nightCare=raising&&childMonths<24&&p.rules?care/14:0
  const sleep=Math.max(5,Math.min(10,p.sleep+(rest?1:0)-(extra?1:0)-nightCare))
  if(nightCare)reasons.push('Ca chăm con nhỏ giảm '+nightCare.toLocaleString('vi-VN')+' giờ ngủ mỗi đêm trong lịch mẫu.')
  const planned=[18,2,12,2,24][role]+(building||studying?10:0)
  const core=[14,40,26,0,10][role]
  const efficiency=focus(s.mind,s.inner)
  const practice=active?.practice!==undefined?Math.round(active.practice/60*4*efficiency):Math.round(Math.max(0,planned-(rest?5:0)-(extra?4:0))*4*efficiency)
  const load=core+practice/4+(extra?16:0)+(target>=0?2:0)+(m==='care'?6:0)+care+transit+(active?.meetings??0)/2
  if(transit)reasons.push('Đi lại '+transit.toLocaleString('vi-VN')+' giờ mỗi tuần.')
  if(active?.meetings){
    social.support+=Math.min(6,active.meetings)
    reasons.push(active.meetings+' buổi liên hệ người thân trong tháng, dự kiến 2 giờ mỗi buổi.')
  }
  const skill=s.skill+Math.round(practice*(home?1.1:1)*(m==='team'?1.12:m==='mentor'?1.35:1))
  const trusted=s.ties[2].bond>=70&&s.ties[2].trust>=55
  const priorBonus=s.role===1?s.bonus:0
  const bonus=role!==1?0:m==='accept'?Math.max(priorBonus,trusted?20:10):priorBonus
  const rate=retired?.35:[.4,1+bonus/100,.36+Math.min(1.15,s.skill/1250),0,.25][role]
  const sideJob=extra?Math.round(p.salary*.32*efficiency):0
  const baselineIncome=Math.round(p.salary*rate)+sideJob
  let earned=s.unemployed&&role===3?sideJob:active?.income??baselineIncome
  let spent=(active?.costs??p.bills)+timing.upfront+(raising?2000:0)+(home?1000:0)+(role===4?2000:0)
  if(timing.upfront)reasons.push('Trả trước '+(timing.upfront*1000).toLocaleString('vi-VN')+' ₫ trước kỳ lương.')
  if(m==='move'&&!s.home)spent+=6000
  if(role===4&&s.role!==4)spent+=8000
  if(role===2&&s.role!==2)spent+=2000
  if(m==='help')spent+=1000
  if(m==='surprise')spent+=2000
  if(m==='retry')spent+=500
  if(m==='loss')earned=0
  let project=s.project+(building?1:0)
  let completed=s.completed
  let success=m==='accept'||m==='win'
  let setback=['surprise','loss','split'].includes(m)
  const milestones:string[]=[]
  if(m==='promise')milestones.push('Kết hôn với '+p.people[3])
  if(m==='family')milestones.push('Đón con về nhà')
  if(m==='retire')milestones.push('Nghỉ hưu')
  if(raising)reasons.push('Nuôi con cần 2 triệu đồng và '+care+' giờ mỗi tuần.')
  if(m==='freelance')milestones.push('Có thu nhập từ '+p.hobby)
  // One common random draw per calendar month, independent of the order of branch evaluation.
  const market=chance(p,s.n,313)
  let unemployed=role===3&&!retired?s.unemployed:0
  if(!active?.fixed&&s.n>=3&&m!=='loss'&&m!=='win'){
    if(role===1&&s.role===1&&market<.018&&m!=='accept'){
      role=3
      unemployed=n
      earned=0
      setback=true
      news.unshift('Công ty cắt giảm nhân sự. Bạn mất việc và thu nhập tháng này.')
      milestones.push('Mất việc')
    }else if(role===2&&market<.13){
      earned=Math.round(earned*.4)
      setback=true
      news.unshift('Khách hủy đơn. Tháng này chỉ còn 40% thu nhập dự kiến.')
    }else if(market>.958&&s.skill>120&&role!==3){
      earned+=1500
      news.unshift('Một khách hàng cũ giới thiệu việc mới. Bạn nhận thêm 1,5 triệu.')
    }
  }
  if(m==='launch'||m==='win'){
    const threshold=Math.min(.94,.18+skill/2400+s.project*.12+(s.ties[1].trust>=65&&s.ties[1].bond>=70?.12:0)+(s.inner.confidence-60)/600)
    success=m==='win'||chance(p,s.n,70)<threshold
    project=0
    if(success){
      earned+=5000
      completed++
      story='Dự án được đón nhận. Bạn nhận thêm 5 triệu đồng.'
      milestones.push('Ra mắt “'+p.goal+'”')
    }else{
      setback=true
      story='Ít người dùng thử. Bạn giữ lại những gì đã học để bắt đầu lại.'
    }
  }
  if(m==='retry'){
    success=skill>=250||chance(p,s.n,20)<efficiency*.6
    setback=!success
    story=success?'Bạn đã qua kỳ thi lại.':'Lần thi này bạn vẫn thiếu vài điểm.'
    if(success)milestones.push('Vượt qua kỳ thi')
  }
  if(m==='accept'&&active?.income!==undefined)story='Nhận việc mới với thu nhập theo điều kiện riêng của nhánh.'
  else if(m==='accept')story=bonus===20?'Đồng nghiệp giới thiệu bạn vào vị trí có lương cao hơn mức cơ bản 20%.':'Bạn nhận vị trí mới với mức lương cao hơn mức cơ bản 10%.'
  if(role===2&&s.role!==2)reasons.push('Đầu tư ban đầu cho việc tự kinh doanh hết 2 triệu đồng.')
  if(role===4&&s.role!==4)reasons.push('Chi 8 triệu để đi du học. Sinh hoạt tăng 2 triệu mỗi tháng.')
  if(home)reasons.push((s.home?'':'Chi 6 triệu để chuyển nhà. ')+'Chỗ ở mới tốn thêm 1 triệu mỗi tháng, hiệu quả luyện tập tăng 10%.')
  if(m==='split')milestones.push('Chia tay '+p.people[3])
  if(!unemployed&&!retired&&role!==s.role&&role!==4)milestones.push(['Trở lại trường','Bắt đầu công việc','Bắt đầu tự kinh doanh','Tạm nghỉ'][role])
  const studied=s.studied+Number((role===0||role===4)&&practice>=24)
  const graduate=s.graduate||m==='graduate'
  if(m==='graduate')milestones.push('Tốt nghiệp')
  if(m==='mentor')reasons.push('Học cùng người hướng dẫn tăng 35% điểm kỹ năng.')
  if(m==='move')milestones.push('Chuyển đến căn hộ bên vịnh')
  if(role===4&&s.role!==4)milestones.push('Bắt đầu du học')
  if(m==='date')milestones.push('Hẹn hò với '+p.people[3])
  if(rank(skill)!==rank(s.skill))milestones.push(rank(skill)+' · '+p.goal)
  earned+=returned
  if(returned)reasons.push('Nhận lại cọc '+(returned*1000).toLocaleString('vi-VN')+' ₫.')
  const beforePay=s.cash-timing.upfront
  if(beforePay<0&&timing.upfront)reasons.unshift('Thiếu '+(-beforePay*1000).toLocaleString('vi-VN')+' ₫ trước kỳ lương.')
  const profit=earned-spent
  const cash=s.cash+profit
  const lonely=!active?.meetings&&!ties.some(v=>v.known&&v.bond>=40&&n-v.last<=2)
  const mind=reflect(p,s.mind,{load,sleep,support:social.support,rest,short:cash<0||beforePay<0&&timing.upfront>0,
    practice,profit,surprise:setback?24:0,success,lonely})
  const conflict=Math.max(0,...ties.filter(v=>v.known).map(v=>v.conflict))
  const missed=!excused&&event.who>=0&&target!==event.who&&s.ties[event.who].known&&m!=='split'?p.people[event.who]:''
  const inner=processMonth(p,s.inner,{m,success,setback,rest,training:building||studying,missed,
    lonely,support:social.support,stress:mind.stress,conflict})
  mind.joy=clamp(mind.joy+(m==='hobby'?9:0)-Math.max(0,inner.loneliness-35)*.21-inner.regret*.08)
  mind.drive=clamp(mind.drive+(inner.confidence-60)*.14-(inner.delay-15)*.12)
  mind.stress=clamp(mind.stress+Math.max(0,conflict-25)*.09)
  if(inner.loneliness>35)reasons.push('Thiếu kết nối làm giảm mức hài lòng dù thu nhập có thể tăng.')
  if(conflict>25)reasons.push('Căng thẳng với người thân khiến bạn thêm áp lực.')
  if(m==='reflect')reasons.push('Nhìn lại chuyện cũ giúp bớt trì hoãn và tiếc nuối.')
  if(inner.setbacks>=2&&setback)reasons.push('Sau '+inner.setbacks+' lần vấp ngã, bạn có thể nhờ góp ý, dành một tháng thử lại hoặc nghỉ ngơi.')
  if(missed)reasons.push('Bạn còn nghĩ tới cuộc hẹn với '+missed+'.')
  if(cash<0&&s.cash>=0)milestones.push('Lần đầu thiếu tiền trong đợt này')
  if(s.cash<0&&cash>=0)milestones.push('Đã bù hết khoản thiếu')
  if(mind.stress>=65&&s.mind.stress<65)milestones.push('Bắt đầu giai đoạn nhiều áp lực')
  if(target>=0&&s.ties[target].bond<80&&ties[target].bond>=80)milestones.push('Trở nên rất thân với '+p.people[target])
  if(load>36)reasons.push('Nhịp bận '+load.toLocaleString('vi-VN')+' giờ/tuần làm tăng áp lực.')
  if(sleep<8)reasons.push('Ngủ '+sleep+' giờ theo lịch mẫu làm giảm năng lượng.')
  if(rest)reasons.push('Thời gian nghỉ giúp hồi sức.')
  if(cash<0)reasons.push('Số dư âm gây thêm áp lực.')
  if(lonely)reasons.push('Đã lâu bạn chưa gặp người thân thiết.')
  if(setback)reasons.push('Biến cố làm tăng căng thẳng trong tháng.')
  if(success)reasons.push('Kết quả tốt giúp tăng động lực.')
  reasons.push('Trạng thái đầu tháng cho phép thực hiện khoảng '+Math.round(efficiency*100)+'% số giờ luyện tập dự định.')
  const place:Place=m==='parent'?'walk':call?'phone':together?'friends':rest?'walk':extra||m==='job'||m==='normal'&&role===1?'work':
    studying||building||m==='launch'||role===0||role===4?'desk':'home'
  const contact=target>=0?target:event.who
  return {n,inner,refunds,contract,origin,beforePay,oneTime:timing.upfront,childOffset:s.childOffset,news,married,childAt,retired,unemployed,studied,graduate,role,home,mind,ties,cash,earned,spent,skill,practice,load,completed,sleep,streak,project,
    reply:social.reply,contact,place,story,reasons,last:m,bonus,achievements:milestones,custom:s.custom}
}
export function automatic(p:Bio,s:Month,strategy:string):Move{
  if(s.contract?.priority!==undefined&&schedule(s.contract,s.n+1-(s.origin??0)).active)p={...p,priority:s.contract.priority}
  if(strategy==='work'||strategy==='study'||strategy==='normal'||strategy==='build')return strategy
  if(s.unemployed)return s.ties[2].trust>=60?'accept':'job'
  if(s.retired)return s.n%2?'hobby':'meet0'
  if(s.cash<0&&s.role!==1)return 'job'
  const tension=s.ties.findIndex(v=>v.known&&v.conflict>=30)
  if(tension>=0)return 'repair'+tension as Move
  if(s.mind.energy<45||s.mind.stress>=65)return 'relax'
  if(encounter(p,s).choices.includes('graduate'))return 'graduate'
  if(s.inner.delay>=55||s.inner.fear>65)return 'reflect'
  if(s.project>=3)return 'launch'
  const invitation=encounter(p,s).who
  if(invitation>=0&&s.ties[invitation].known&&s.n-s.ties[invitation].last>=2)return 'listen'+invitation as Move
  const missing=s.ties.map((v,i)=>({...v,i})).filter(v=>v.known&&s.n-v.last>=3&&available(v.i,s.n))
    .sort((a,b)=>a.last-b.last)[0]?.i??-1
  if(missing>=0)return 'meet'+missing as Move
  return (['meet0','build','work','hobby'] as Move[])[p.priority]
}
