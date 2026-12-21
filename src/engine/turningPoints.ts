import type {Bio} from '../domain/biography.ts'
import type {Encounter,Situation,Move} from './encounters.ts'

// A milestone can be declined. Give the player time before bringing it up again.
export function storyBeat(p:Bio,s:Situation,roll:number):Encounter|undefined{
  const [family,friend,colleague,partner,neighbor]=p.people
  const age=p.age+Math.floor(s.n/12)
  const offer=(title:string,body:string,choices:Move[],who=-1,important=false)=>({title,body,choices,who,important})
  if(s.n<3)return
  if(s.ties[1].news==='chuyển thành phố để mở xưởng vẽ')
    return offer('Những thùng đồ trước cửa',friend+' vừa nhận việc ở thành phố khác. “Cậu có muốn thử làm chung từ xa không?”',['team','listen1','normal'],1,true)
  if(s.ties[1].news==='mở triển lãm cá nhân'&&s.ties[1].respect>=64&&s.ties[1].awayUntil!==s.n)
    return offer('Một chỗ trong triển lãm',friend+' dành một góc trưng bày cho dự án của bạn. Một lần giúp đỡ trước đây đã mở ra cơ hội này.',[s.project?'launch':'build','team','meet1'],1,true)
  if(s.ties[2].news&&s.ties[2].wins&&s.ties[2].trust>=60&&s.ties[2].awayUntil<s.n)
    return offer('Người quen cũ, cơ hội mới',colleague+' vừa lập nhóm và muốn có bạn trong đội.',['accept','mentor','normal'],2,true)
  if(s.ties[3].known&&s.ties[3].conflict>62&&s.n%6===1)
    return offer('Lá thư chưa gửi',partner+' nói rằng hai người cần một cuộc trò chuyện thật lòng trước khi quyết định đi tiếp.',['listen3','repair3','split'],3,true)
  if(s.childAt>=0){
    const years=(s.n-s.childAt+(s.childOffset??0))/12
    if(years===1)return offer('Sinh nhật đầu tiên','Con vừa tròn một tuổi. Bạn muốn dành ngày này bên ai?',['meet0',s.ties[3].known?'meet3':'meet1','hobby'])
    if(years===6)return offer('Ngày con vào lớp một','Con nhờ bạn cùng chọn sách. Bạn có thể hoãn dự án một hôm để đi cùng con.',['parent','work','normal'],-1,true)
    if(years===18)return offer('Con đã lớn','Khoản nuôi con định kỳ vừa kết thúc. Con đang cân nhắc đi học xa.',['parent','reflect','normal'],-1,true)
  }
  if(s.n%12===0&&age%5===0&&p.worry!=='Chưa cung cấp'){
    return offer('Năm '+age+' tuổi','Bạn tìm lại dòng chữ từng viết “'+p.worry+'”. Giờ bạn muốn dành điều gì cho bản thân?',['reflect','meet0','hobby'],-1,true)
  }
  if(roll>.38)return
  const catalog=[
    offer('Bức ảnh chụp vội',family+' gửi một tấm ảnh cũ. Bạn nhớ lại bữa cơm mà ai cũng có mặt.',['listen0','meet0','hobby'],0),
    offer('Tối nay tắt máy sớm?','Đã mấy tối bạn mang việc về nhà. Nếu để sáng mai làm, bạn sẽ có một tối thảnh thơi.',['relax','study','build']),
    offer('Một lá thư cho tương lai','Nếu được nhắn một điều tới chính mình sau mười năm, bạn muốn nhắc mình về ai?',['reflect','meet1','meet0']),
    offer('Buổi gặp ở thư viện',neighbor+' rủ bạn mang theo thứ mình đang làm để cả nhóm cùng góp ý.',['meet4','build','study'],4),
    offer('Không cần làm một mình',friend+' nhớ lần hai bạn cùng lên ý tưởng. “Mình bắt tay làm thử một phần nhỏ nhé?”',['team','listen1','relax'],1),
    offer('Một giờ cho chính mình','Bạn tìm lại món đồ cũ gắn với sở thích '+p.hobby.toLowerCase()+'.',['hobby','reflect','normal']),
    offer('Một chiếc ghế trống',colleague+' đang tìm người để trao đổi kinh nghiệm trong ngành '+p.occupation.toLowerCase()+'.',['mentor','meet2','study'],2),
    offer('Một lần thử sức','Có một cuộc thi nhỏ về '+p.goal.toLowerCase()+'. Bạn có một tháng chuẩn bị.',[s.project?'launch':'build','team','study']),
    !p.rules||s.ties[1].milestones.some(e=>e.line==='Cùng làm bản thử')?
      offer('Lời mời từ nhóm cũ',friend+' hỏi bạn còn giữ bản phác thảo năm ấy không.',['listen1','team','normal'],1):
      offer('Ghé thăm xưởng vẽ',friend+' muốn nghe bạn góp ý về một bản vẽ mới.',['listen1','meet1','study'],1),
    offer('Lịch trống ngày Chủ nhật','Bạn muốn tranh thủ kiếm thêm, đi dạo hay gọi về nhà?',['work','relax','meet0']),
    offer('Một ngày không kế hoạch','Trời mát. Bạn đi ngang hiệu sách và thấy một cuốn về '+p.occupation.toLowerCase()+'.',['study','relax','hobby']),
    offer('Học cách nói lời từ chối','Có thêm một lời nhờ vả khi bạn vừa thu xếp được thời gian cho riêng mình.',['work','reflect','relax'])
  ]
  return catalog[Math.floor(roll/.38*catalog.length)%catalog.length]
}
