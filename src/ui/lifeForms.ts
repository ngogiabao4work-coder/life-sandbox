import {btn,esc,icon,check,checked,field,num,val} from './components.ts'
import {choiceSchema,decisionSchema,experimentSchema,type Choice,type Decision,type Experiment} from '../engine/futures.ts'
import {amount,badge} from './lifeViews.ts'

const text=(key:string,title:string,v:string)=>field(key,title,v,'text','required maxlength="64"')
function number(key:string,label:string,value:number,max:number,step:number,min=0){
  return `<label>${label}<input required type="number" name="${key}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`
}
const millions=(key:string,label:string,value:number)=>number(key,label,value/1_000_000,100000,.001)
const cash=(key:string)=>Math.round(num(key)*1_000_000)

export function heading(title:string,close='home'){
  return '<div class="lifeRow"><h1 tabindex="-1">'+title+'</h1>'+btn(close,'','X','ghost','Đóng')+'</div>'
}
export function wizard(d:Decision,step:number,single:boolean,timeOnly=false){
  const editing=step>0
  const v=d.options[step-1]
  const title=editing?'Lựa chọn '+(step===1?'A':'B'):'Nếu mình chọn khác đi?'
  const next=single||step===2?'Xem hai cuộc sống':'Tiếp theo · Lựa chọn '+(step===0?'A':'B')
  return heading(title)+`<form id="lifeSetup">
    ${single?'':'<small>'+(step+1)+' / 3 · Thay các số gợi ý bằng số của bạn.</small>'}
    ${editing?choiceForm(v,d.goal,timeOnly):`
      ${text('question','Bạn đang phân vân điều gì?',d.question)}
      ${text('goal','Bạn muốn dành thời gian cho việc gì?',d.goal)}
      ${field('date','Bắt đầu từ ngày',d.date,'date','min="2000-01-01" max="2098-12-31" required')}
      <div class="moneyNote">Triệu đồng · 0,5 = 500.000 ₫</div>
      <div class="lifePair">
        ${millions('savings','Tiền đang có',d.savings)}
        ${millions('cost','Chi chung / tháng',d.cost)}
      </div>
      <small>Chi chung gồm những khoản giống nhau ở cả hai hướng.</small>
      ${check('noMoney','Chỉ so thời gian, đặt mọi khoản tiền về 0',timeOnly)}`}
    <div class="formIssue" role="alert"></div>
    <div class="lifeRow submitLife">
      ${step&&!single?btn('back','Quay lại','ChevronLeft','ghost'):''}
      <button class="primary">${next}${icon('ArrowRight')}</button>
    </div>
    <small>Khi xem kết quả, bản mô phỏng được lưu trong trình duyệt trên máy này.</small>
  </form>`
}
function choiceForm(v:Choice,goal:string,timeOnly:boolean){
  const days=v.days+' ngày/tuần · '+v.travel+' phút đi một chiều'
  return `${text('name','Tên lựa chọn',v.name)}
    <div ${timeOnly?'hidden':''}>
    <div class="moneyNote">Triệu đồng mỗi tháng</div>
    <div class="lifePair">
      ${millions('income','Thu nhập',v.income)}
      ${millions('extra','Chi ngoài khoản chung',v.extra)}
    </div>
    </div>
    <div class="moneyNote">Một ngày điển hình</div>
    <div class="lifePair">
      ${number('work','Giờ đi làm',v.work/60,14,.25)}
      ${number('focus','Giờ cho '+esc(goal),v.focus/60,14,.25)}
    </div>
    ${check('first','Làm mục tiêu cá nhân trước khi đi làm',v.first)}
    <details class="moreLife">
      <summary><span id="dailyNote">${days}</span><small id="feeNote" ${timeOnly?'hidden':''}>Chi ban đầu · ${amount(v.upfront)}</small></summary>
      <div class="lifePair">
        ${number('travel','Phút đi một chiều',v.travel,240,1)}
        ${number('days','Ngày / tuần từ thứ Hai',v.days,7,1,1)}
      </div>
      <div ${timeOnly?'hidden':''}>${millions('upfront','Chi một lần khi bắt đầu (triệu đồng)',v.upfront)}</div>
      <small>Ngày bắt đầu lúc 8h. Có tối đa 14 giờ cho các hoạt động trên, gồm đi và về.</small>
    </details>`
}
export function readStep(d:Decision,step:number){
  if(step===0){
    const result=decisionSchema.safeParse({...d,date:val('date'),question:val('question'),goal:val('goal'),
      savings:cash('savings'),cost:cash('cost')})
    if(!result.success)throw Error('Nhập câu hỏi, mục tiêu và ngày bắt đầu hợp lệ.')
    if(checked('noMoney')){
      result.data.cost=0
      result.data.savings=0
      for(const v of result.data.options)v.income=v.extra=v.upfront=0
    }
    return result.data
  }
  const option=choiceSchema.safeParse({name:val('name'),income:cash('income'),extra:cash('extra'),
    upfront:cash('upfront'),first:checked('first'),work:Math.round(num('work')*60),
    focus:Math.round(num('focus')*60),travel:num('travel'),days:num('days')})
  if(!option.success){
    const issue=option.error.issues[0]
    throw Error(issue.code==='custom'?issue.message:'Kiểm tra tên lựa chọn và các số vừa nhập.')
  }
  const next=structuredClone(d)
  next.options[step-1]=option.data
  return next
}
export function tryForm(x:Experiment){
  return heading('Nếu có thay đổi?')+`<form id="tryChange">
    <h3>${badge(1)} Đổi hướng giữa chừng</h3>
    <p>Bắt đầu giống A, sau đó chuyển sang B. Để tháng 1 nếu bạn muốn thử B ngay từ đầu.</p>
    ${number('switchAt','Chuyển sang B từ tháng thứ',x.switchAt,12,1,1)}
    <h3>${icon('Zap')} Biến cố cho cả hai hướng</h3>
    <div class="lifePair">
      ${number('shock','Xảy ra ở tháng thứ',x.shock,12,1,1)}
      ${millions('expense','Chi thêm (triệu đồng)',x.expense)}
    </div>
    ${check('unpaid','Tháng đó làm việc nhưng không được trả tiền',x.unpaid)}
    <div class="lifeRow">${btn('costly','Tốn thêm 5 triệu',undefined,'outline')}${btn('lose','Mất một kỳ lương',undefined,'outline')}</div>
    <div class="formIssue" role="alert"></div>
    <button class="primary">Xem điều gì thay đổi ${icon('ArrowRight')}</button>
    ${btn('reset','Bỏ các thay đổi','RotateCcw','textlink')}
  </form>`
}
export function readExperiment(){
  return experimentSchema.parse({switchAt:num('switchAt'),shock:num('shock'),expense:cash('expense'),unpaid:checked('unpaid')})
}
