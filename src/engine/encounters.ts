import {storyBeat} from './turningPoints.ts'
import type {Bio} from '../domain/biography.ts'
import {available,type Tie} from './relationships.ts'
import type {Inner} from './innerLife.ts'
import type {Mind} from './mind.ts'

export const moves=['pathA','pathB','normal','work','study','build','relax','help','team','accept',
  'move','exchange','retry','launch','date','meet0','meet1','meet2','meet3','meet4','job',
  'college','leave','startup','travel','loss','win','surprise','hobby','split','mentor','care','graduate','reflect','promise','family','retire','reunion','freelance',
  'listen0','listen1','listen2','listen3','listen4','repair0','repair1','repair2','repair3','repair4','parent','decline'] as const
export type Move=typeof moves[number]
export type Situation={
  inner:Inner,childOffset?:number,married:boolean,childAt:number,retired:boolean,unemployed:number,news:string[],
  n:number,ties:Tie[],mind:Mind,role:number,skill:number,home:boolean,cash:number,
  streak:number,project:number,custom:boolean,studied:number,graduate:boolean,completed:number
}
export type Encounter={title:string,body:string,who:number,choices:Move[],important:boolean}
export function chance(p:Bio,n:number,salt=0){
  let x=p.seed+Math.imul(n+1,2654435761)+salt
  x=Math.imul(x^(x>>>16),0x21f0aaad)
  x=Math.imul(x^(x>>>15),0x735a2d97)
  return ((x^(x>>>15))>>>0)/4294967296
}
export function encounter(p:Bio,s:Situation):Encounter{
  const people=p.people
  const ask=(title:string,body:string,choices:Move[],who=-1,important=false)=>({title,body,choices,who,important})
  if(!s.n&&s.custom)return ask('Bạn sẽ chọn hướng nào?',p.name+' đang cân nhắc hai con đường. Có thể quay về đây bất cứ lúc nào để thử hướng còn lại.',['pathA','pathB','normal'],-1,true)
  if(!s.n)return ask('Một lời rủ rê từ '+people[1],'“Tụi mình thử làm một trò chơi nhỏ nhé? Tớ lo phần vẽ, cậu lo phần còn lại. Tối thứ Bảy này bắt đầu được không?”',['team','work','relax'],1,true)
  const latest=s.ties[1].milestones.at(-1)
  if(p.rules&&latest?.line==='Mời cộng sự mới'&&s.n===latest.month+1)
    return ask('Một bản vẽ gửi tới bạn',people[1]+' đang làm dự án cùng một người khác. “Cậu muốn xem bản thử không?”',['listen1','team','normal'],1)
  if(p.rules&&s.n===3&&s.ties[1].milestones.some(item=>item.line==='Cùng làm bản thử')&&s.project)
    return ask('Giữ lại phần nào?',people[1]+' muốn vẽ thêm một màn chơi. Bạn muốn đưa bản thử ra sớm.',['listen1','launch','team'],1)
  if(p.rules&&s.n===6&&s.project>=2&&s.ties[1].milestones.some(item=>item.line==='Cùng làm bản thử'))
    return ask('Đưa bản thử đến người chơi',people[1]+' đề nghị mời một nhóm nhỏ chơi thử. Bạn muốn ra mắt, nghe góp ý hay tự sửa tiếp?',['launch','listen1','build'],1,true)
  if(p.rules&&s.n===12&&s.ties[1].milestones.some(item=>item.month===1&&item.line==='Cùng làm bản thử'))
    return ask('Một năm từ bản vẽ đầu tiên',people[1]+' gửi lại bản vẽ cũ của hai bạn. “Giờ nhìn lại, cậu thấy sao?”',['listen1','team','reflect'],1)
  if(s.n===1&&s.project&&!s.custom&&s.ties[1].visits>0)return ask('Bản thử đầu tiên','Hai bạn có bản thử, nhưng phần cuối vẫn chưa ổn. '+people[1]+' chờ xem bạn muốn làm gì tiếp.',['launch','team','relax'],1,true)
  if(s.n===1&&s.streak)return ask('Một chỗ trống trong nhóm',people[2]+' hỏi bạn có muốn nhận công việc chính thức. Lương đều hơn, nhưng thời gian học sẽ ít đi.',['accept','study','meet2'],2,true)
  if(s.n===1&&s.role===4)return ask('Lần đầu xa nhà',people[0]+' hỏi bạn đã quen với nơi mới chưa.',['meet0','study','meet4'],0)
  if(s.n===1&&s.ties[0].visits===0)return ask('Hôm nay ăn cơm nhà nhé?',people[0]+' nhắn hỏi đã lâu rồi cả nhà chưa ngồi ăn cùng nhau.',['meet0','study','work'],0)
  if((s.role===0||s.role===4)&&!s.graduate&&s.studied>=24&&s.skill>=900&&(s.studied===24||s.n%12===0))
    return ask('Ngày bảo vệ cuối khóa','Bạn đã tích lũy đủ 24 tháng học và 900 điểm kỹ năng trong mô phỏng. Bạn có thể tốt nghiệp và đi làm hoặc tiếp tục học.',['graduate','study','build'],-1,true)
  const age=p.age+Math.floor(s.n/12)
  if(s.retired&&s.n%5===0)return ask('Thời gian của mình','Buổi sáng bây giờ thảnh thơi hơn. Bạn muốn dành hôm nay cho ai?',['hobby','meet0','listen1'])
  if(s.unemployed===s.n&&s.role===3)return ask('Tìm lại nhịp sống','Sau đợt cắt giảm nhân sự, bạn có thể nhờ '+people[2]+' giới thiệu việc, tự tìm chỗ mới hoặc học thêm.',[s.ties[2].trust>=60?'accept':'meet2','job','study'],2,true)
  if(age>=60&&!s.retired&&s.n%12===0)return ask('Một nhịp sống mới','Bạn muốn nghỉ hưu với khoản thu giả định bằng 35% lương cơ bản, tiếp tục làm việc hay dành thời gian cho gia đình?',['retire','normal','meet0'],-1,true)
  if(s.ties[3].known&&s.ties[3].awayUntil>s.n&&s.ties[3].news)
    return ask('Hai người, hai dự định',people[3]+' vừa nhận cơ hội đi xa. “Mình muốn thử, nhưng cũng lo hai đứa sẽ xa nhau.”',['listen3','meet3','normal'],3,true)
  if(s.ties[1].awayUntil===s.n&&s.ties[1].known&&s.role!==4)return ask('Ngày gặp lại',people[1]+' đã về. “Thứ Bảy này, vẫn quán cũ nhé?”',['reunion','listen1','normal'],1,true)
  const beat=storyBeat(p,s,chance(p,s.n,699))
  if(beat)return beat
  const conflict=s.ties.findIndex(v=>v.known&&v.conflict>=35)
  if(conflict>=0&&s.n%9===2)return ask('Có một khoảng cách',people[conflict]+' vẫn nhớ những lần lỡ hẹn. Hai người sẽ nói gì với nhau?',['repair'+conflict as Move,'listen'+conflict as Move,'normal'],conflict,true)
  if(s.inner.loneliness>=55&&s.n%7===1)return ask('Điện thoại im lặng','Bạn lướt qua những tấm ảnh cũ. Đã lâu rồi bạn chưa kể cho ai nghe chuyện của mình.',['meet1','listen0','reflect'])
  if(s.inner.setbacks&&s.inner.fear>=52&&s.n%4===0)return ask('Sau lần vấp ngã',p.worry==='Chưa cung cấp'?'Mình đang chần chừ. Bước nhỏ nào có thể giúp mình bắt đầu lại?':'Bạn vẫn còn nghĩ về điều này. “'+p.worry+'”. Bạn muốn thử lại theo cách nào?',['reflect','team','build'])
  if(s.inner.delay>=47&&s.n%3===2)return ask('Lại để tới ngày mai?','Có một việc cứ nằm mãi trong danh sách dự định. Thử bắt đầu từ việc nhỏ nhất nhé.',['reflect','study','relax'])
  if((s.mind.energy<30||s.mind.stress>72)&&s.n%4===1)return ask('Lịch đang quá dày','Tháng trước bạn xuống sức. Nếu giữ nhịp này, bạn sẽ khó hoàn thành số giờ luyện tập dự định.',['relax','meet0','work'])
  if(s.cash<0&&s.n%6===2)return ask('Khoản thiếu vẫn còn','Tiền chi đã vượt số tiền bạn có. Một công việc ổn định hay một đợt làm thêm sẽ hợp với bạn hơn?',['job','work','normal'],-1,true)
  if(s.ties[3].known&&s.ties[3].bond<38&&s.n%3===1)return ask('Có điều cần nói',people[3]+' thấy hai người đang dần xa nhau. “Mình có thể ngồi lại nói chuyện được không?”',['meet3','split','normal'],3,true)
  if(s.n===2&&!s.ties[4].known)return ask('Một người bạn mới',people[4]+' bắt chuyện ở bến cảng. Hai người cùng thích '+p.hobby.toLowerCase()+'.',['meet4','hobby','study'],4)
  if(s.ties[2].bond>=70&&s.n%6===5&&available(2,s.n))
    return ask('Một người dẫn đường',people[2]+' nhớ những lần hai bạn giúp nhau. “Để mình kèm bạn làm thử dự án nhé?”',['mentor','accept','normal'],2,true)
  const ally=s.ties.findIndex((v,i)=>v.known&&v.bond>=75&&available(i,s.n))
  if(ally>=0&&s.mind.stress>=45&&s.n%2!==0)
    return ask('Một chỗ dựa',people[ally]+' nhận thấy gần đây bạn có vẻ quá tải và muốn dành một buổi ngồi nghe bạn kể.',['meet'+ally as Move,'relax','work'],ally)
  if(age>=18&&s.ties[3].known&&s.ties[3].trust>=75&&s.ties[3].conflict<25&&s.n%6===3){
    if(!s.married)return ask('Về chung một nhà?',people[3]+' muốn cùng bạn xây dựng gia đình. “Bạn thấy mình đã sẵn sàng chưa?”',['promise','listen3','normal'],3,true)
    if(s.childAt<0)return ask('Một thành viên mới','Hai bạn đang cân nhắc việc nuôi con. Trong mô phỏng, gia đình cần thêm 2 triệu mỗi tháng và thời gian chăm sóc.',['family','listen3','normal'],3,true)
  }
  if(s.inner.passion>=3&&s.n%7===2)return ask('Từ sở thích đến công việc','Một người thích những gì bạn làm và mời bạn nhận dự án về '+p.hobby.toLowerCase()+'.',['freelance','hobby','normal'],-1,true)
  if(s.ties[0].age>=60&&s.n%8===3)return ask('Cần một bàn tay',people[0]+' muốn nhờ bạn thu xếp vài việc trong nhà. Bạn muốn góp 1 triệu hay dành thời gian lắng nghe?',['help','listen0','work'],0)
  if(s.childAt>=0&&s.ties[3].known&&s.n-s.childAt+(s.childOffset??0)<216&&s.n%5===2)return ask('Cuối tuần của gia đình','Con muốn dành một ngày cùng bạn. Việc riêng vẫn còn đó.',['meet3','hobby','work'],3)
  if(s.n%12===0)return ask('Thêm một tuổi','Nếu được giữ một điều trong năm tới, bạn sẽ dành thời gian cho ai hay việc gì?',['meet0','build','hobby'],-1,true)
  const urgent=s.ties.findIndex((v,i)=>v.known&&s.n-v.last>=5&&available(i,s.n))
  if(urgent>=0&&s.n%3===0)return ask('Tin nhắn từ '+people[urgent],(urgent===0?'“Dạo này con thế nào? Đã ':'“Dạo này bạn thế nào? Đã ')+(s.n-s.ties[urgent].last)+' tháng rồi mình chưa dành thời gian cho nhau.”',['meet'+urgent as Move,'relax','study'],urgent)
  if(s.n%7===4&&s.ties[1].bond>=40&&available(1,s.n))
    return ask('Đến lượt bạn lắng nghe',people[1]+' đang gặp khó khăn với dự án riêng. “Cậu có thể dành vài tối cùng tớ sửa lại từ đầu không?”',['care','meet1','work'],1)
  if(s.project>=3&&s.n%5===0)return ask('Đến lúc ra mắt?','Dự án “'+p.goal+'” đã qua nhiều lần thử. Bạn có thể giới thiệu với mọi người hoặc sửa thêm.',['launch','team','build'],1,true)
  const event=Math.floor(chance(p,s.n)*11)
  switch(event){
    case 0:return ask('Một lời mời làm việc',people[2]+' đang tìm người cho vị trí '+p.occupation+'. Bạn có muốn đổi hướng?',['accept','meet2','normal'],2,true)
    case 1:if(s.role!==0&&s.role!==4)return ask('Một lớp học mới','Một lớp nâng cao vừa mở đăng ký. Bạn muốn dành thời gian học thêm hay tự làm thử?',['study','build','normal'])
      return ask('Lỡ một kỳ thi','Lần này bạn chưa đạt. Đăng ký thi lại tốn 500.000 ₫ và cần thời gian ôn.',['retry','meet1','relax'],-1,true)
    case 2:if(s.role===4)return ask('Nhớ nhà','Bạn đang học xa nhà. Một cuộc gọi về nhà có thể giúp bạn thấy gần mọi người hơn.',['meet0','meet1','study'])
      return ask('Một kỳ học ở xa','Trường còn một suất du học. Chi phí ban đầu 8 triệu, sinh hoạt tăng 2 triệu mỗi tháng.',['exchange','study','normal'],-1,true)
    case 3:return ask('Nhà có việc',people[0]+' cần giúp đỡ. Bạn có thể góp 1 triệu hoặc dành thời gian trò chuyện.',['help','meet0','work'],0,true)
    case 4:if(s.role===4)return ask('Hai múi giờ',people[1]+' muốn hẹn một cuộc gọi để bàn về dự án chung.',['meet1','team','hobby'],1)
      return ask('Một ngày ngoài bến cảng',people[1]+' muốn hẹn bạn đi dạo và nói chuyện về dự định sắp tới.',['meet1','team','hobby'],1)
    case 5:if(!s.home)return ask('Căn hộ bên vịnh','Đổi chỗ ở tốn 6 triệu và thêm 1 triệu mỗi tháng. Căn hộ mới có một góc riêng cho dự án.',['move','work','normal'],-1,true)
      return ask('Một buổi tân gia','Bạn đã có góc làm việc riêng. Mời ai đến chơi trước?',['meet1','meet0','build'])
    case 6:if(s.ties[3].known&&s.role===4)return ask('Yêu xa',people[3]+' rủ bạn cùng xem phim qua cuộc gọi tối nay.',['meet3','study','relax'],3)
      if(s.ties[3].known)return ask('Một tối dành cho hai người',people[3]+' mong hai người cùng đi ăn tối, để điện thoại ở nhà.',['meet3','hobby','work'],3)
      if(s.ties[3].visits||s.ties[3].memory==='Đã chia tay')return ask('Một tin nhắn từ người cũ',people[3]+' muốn biết liệu hai người có thể bắt đầu lại.',['date','reflect','normal'],3,true)
      return ask('Lời hẹn từ '+people[3],people[3]+' muốn tìm hiểu bạn. Cả hai có thể thử hẹn hò hoặc để dịp khác.',['date','hobby','normal'],3,true)
    case 7:return ask('Cuối tháng bận rộn','Một khách hàng muốn giao thêm việc. Thu nhập có thể tăng nhưng bạn sẽ phải cắt bớt thời gian nghỉ.',['work','meet2','relax'])
    case 8:if(s.completed)return ask('Sau lần ra mắt','Dự án của bạn đã được chú ý. Bạn muốn chia sẻ kinh nghiệm, bắt đầu dự án khác hay nghỉ một chút?',['meet4','build','hobby'])
      return ask('Dự án cá nhân','Một ý tưởng về “'+p.goal+'” đang dần rõ hơn. Bạn có thể dành thời gian cho nó hoặc hợp tác với bạn thân.',['team','build','study'],1)
    case 9:return ask('Một khoản chi bất ngờ','Máy tính hỏng. Sửa ngay mất 2 triệu. Bạn cũng có thể mượn máy hoặc tạm nghỉ.',['surprise','meet1','relax'],-1,true)
    default:return ask('Khoảng trống cuối tuần','Bạn có một khoảng thời gian trống. Điều gì xứng đáng với tháng này?',['hobby','study','meet0'])
  }
}
export function label(p:Bio,m:Move):string{
  if(m.startsWith('meet'))return 'Dành thời gian cho '+p.people[+m.slice(4)]
  if(m.startsWith('listen'))return 'Lắng nghe '+p.people[Number(m.at(-1))]
  if(m.startsWith('repair'))return 'Làm lành với '+p.people[Number(m.at(-1))]
  const names:Partial<Record<Move,string>>={
    decline:'Báo bận và xin hẹn dịp khác',parent:'Dành thời gian cho con',reflect:'Viết nhật ký và chia nhỏ mục tiêu',promise:'Kết hôn',family:'Cùng nuôi con',retire:'Nghỉ hưu',
    reunion:'Gặp lại '+p.people[1],freelance:'Nhận dự án từ sở thích',
    mentor:'Học cùng '+p.people[2],care:'Giúp '+p.people[1]+' hoàn thành dự án',graduate:'Tốt nghiệp và đi làm',
    pathA:p.alternatives[0],pathB:p.alternatives[1],normal:'Giữ nhịp hiện tại',
    work:'Nhận thêm việc',study:'Tập trung học',build:'Làm dự án riêng',relax:'Dành thời gian nghỉ',
    help:'Góp tiền giúp gia đình',team:'Làm dự án cùng '+p.people[1],accept:'Nhận lời mời làm việc',
    move:'Chuyển đến căn hộ mới',exchange:'Nhận suất du học',retry:'Thi lại',launch:'Ra mắt dự án',
    date:'Bắt đầu hẹn hò',job:'Đi làm toàn thời gian',college:'Quay lại học',leave:'Tạm nghỉ công việc',
    startup:'Tự kinh doanh',travel:'Đi du học',loss:'Mất nguồn thu tháng này',win:'Dự án được đón nhận',
    surprise:'Trả khoản phát sinh',hobby:'Thư giãn với '+p.hobby.toLowerCase(),split:'Kết thúc mối quan hệ'
  }
  return names[m]!
}
