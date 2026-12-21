import{r as e,u as t}from"./schedule-HPJdWLXV.js";import{B as n,D as r,E as i,I as a,K as o,L as s,M as c,N as l,P as u,R as ee,S as d,T as f,W as p,_ as m,a as h,b as g,c as _,f as v,g as y,i as b,j as x,k as S,p as C,r as w,s as T,t as E,u as D,w as te,y as ne,z as O}from"./components-DySNHKt4.js";import{t as k}from"./sample-Cump9JCo.js";import{a as A}from"./cashflow-t1OXWlQN.js";function re(e,t,n){let r=new Set([420,1325]);for(let i of[e,t])for(let e of i.tasks)r.add(e.a-n),e.route&&(r.add(e.a-n+e.route),r.add(e.b-n-e.route)),r.add(e.b-n+1);return r.size===2&&r.add(900),[...r].sort((e,t)=>e-t)}function ie(t,n,r){let i=(t,n)=>{let i=e(t,r+n);return i.segment?.kind??i.current?.kind??`rest`},a=e=>i(t,e)!==i(n,e);return a(600)?600:re(t,n,r).find(a)??600}var j=`Asia/Ho_Chi_Minh`,M=()=>o.Now.plainDateISO(j).add({days:1}).toString(),N=i().min(0).max(1e11),P=i().min(1).max(12),F=x().trim().min(1).max(64),I=i().min(0).max(840),L=S({name:F,income:N,extra:N,upfront:N,work:I,focus:I,travel:i().min(0).max(240),days:i().min(1).max(7),first:f()}).refine(e=>e.work+e.focus+2*e.travel<=840,`Tối đa 14 giờ cho công việc, đi lại và mục tiêu mỗi ngày.`).refine(e=>e.work>0||!e.travel,`Đặt thời gian đi lại bằng 0 nếu không đi làm.`),R=S({question:F,goal:F,date:d().min(10).refine(e=>e>=`2000-01-01`&&e<`2099-01-01`),savings:N,cost:N,options:c([L,L])}),ae=S({switchAt:P,shock:P,expense:N,unpaid:f()}),z=()=>({switchAt:1,shock:2,expense:0,unpaid:!1});function oe(){let e={date:M(),savings:15e6,cost:6e6},t={name:`Đi làm toàn thời gian`,income:12e6,extra:0,upfront:0,work:480,focus:60,travel:30,days:5,first:!1};return[{...e,question:`Đi làm hay học nghề?`,goal:`Học thiết kế`,options:[t,{...t,name:`Học nghề và làm thêm`,work:240,focus:300,first:!0,income:6e6,upfront:4e6}]},{...e,question:`Chuyển nhà gần công ty?`,goal:`Học tiếng Anh`,cost:4e6,options:[{...t,name:`Ở lại nhà cũ`,travel:70,extra:3e6},{...t,name:`Chuyển nhà`,travel:10,extra:4e6,upfront:3e6,focus:120,first:!0}]},{...e,question:`Có nên nhận thêm việc?`,goal:`Dự án cá nhân`,options:[{...t,name:`Giữ lịch hiện tại`,focus:120,first:!0},{...t,name:`Nhận thêm việc`,work:600,income:15e6,days:6,focus:30}]}]}function se(e,t,n,r){let i=[],a=[],o=0,s=0,c=0,l=0,u=0,d=0;for(let f=1;f<=12;f++){let p=r[f-1],m=p.until(r[f]).days,h=n===1&&f>=t.switchAt,g=e.options[+!!h],_=h?f===t.switchAt:f===1,v=e.cost+g.extra,y=[];for(let e=0;e<m;e++){let n=p.add({days:e}),r=ee(n.toString(),j),a=n.dayOfWeek<=g.days,h=a?g.work:0,b=a?g.travel*2:0,x=a?g.focus:0,S=960-h-b-x,C=_&&e===0?g.upfront:0,w=f===t.shock&&e===0?t.expense:0,T=Math.floor(v*(e+1)/m)-Math.floor(v*e/m),E=e===m-1&&!(t.unpaid&&f===t.shock)?g.income:0;C&&i.push({at:r,value:-C,label:`Chi ban đầu · `+g.name}),w&&i.push({at:r,value:-w,label:`Phát sinh`}),T&&i.push({at:r+420,value:-T,label:`Chi trong ngày`}),E&&i.push({at:r+1439,value:E,label:`Thu cuối tháng`});let D=C+w+T;y.push({date:n.toString(),start:r,choice:g,active:a,month:f,work:h,travel:b,focus:x,personal:S,spent:D,paid:E}),o+=h,s+=b,c+=x,l+=S,u+=E,d+=D}let b=A(e.savings,i);a.push({days:y,cash:b.balance,low:b.low,first:b.first,work:o,travel:s,focus:c,personal:l,income:u,spent:d,rows:b.rows})}return a}function B(e){let t=[],n=e.start+480;function r(r,i){if(!i)return;let a=n,o=a+i;t.push({kind:r,id:r+a,a,b:o,pay:0,paidAt:o,route:r===`work`?e.choice.travel:0}),n=o}return e.choice.first&&r(`study`,e.focus),r(`work`,e.work+e.travel),e.choice.first||r(`study`,e.focus),t}function ce(e,r){let i=n(e.start,j),a=i.dayOfWeek-1,o=i.subtract({days:a}).toPlainDate().toString(),s=B(e);return t({...k(!0),date:o,title:r,need:e.focus,weeks:1,due:7,block:1,cut:e.start+1440,fixed:s})}function le(e,t){let n=e.flatMap(e=>e.days),r=n.findIndex(e=>e.start===t);return n.slice(r,r+7)}var ue=e=>e.expense>0||e.unpaid,V=S({id:u(),decision:R,experiment:ae,week:S({side:l([r(0),r(1)]),start:i(),actual:i().min(0).max(6720).nullable()}).optional()}),H=`life-futures-v1`;function de(){let e=null,t=[],n=``,r=!1;try{(e=localStorage.getItem(H))&&(t=te(V).parse(JSON.parse(e)))}catch{r=!0,n=`Chưa đọc được bản lưu. Các thay đổi chỉ ở trong thẻ này.`}return{put:function(i){let a=V.parse(i),o=[a,...t.filter(e=>e.id!==a.id)];if(!r)try{if(localStorage.getItem(H)!==e)return n=`Lịch sử đã thay đổi ở thẻ khác. Tải lại trang trước khi lưu.`,!1;let t=JSON.stringify(o);localStorage.setItem(H,t),e=t,n=``}catch{n=`Máy chưa lưu được. Bản này chỉ ở trong thẻ hiện tại.`}return t=o,!0},get items(){return t},get warning(){return n}}}var U=e=>`<span class="pathId path`+e+`">`+(e?`B`:`A`)+`</span>`,et=new Intl.NumberFormat(`vi-VN`,{maximumFractionDigits:3}),W=e=>Math.abs(e)>=1e6&&e%1e3==0?et.format(e/1e6)+` tr`:v(e),G=e=>s(e).trim(),K=e=>p(e,j,`short`);function tt(){return`<div class="lifeBar">
    <a class="logo backSimple" href="./" title="Cây cuộc đời"><span class="mark">${D(`TreePalm`,28)}${D(`Waves`,28)}</span><strong>Life Sandbox</strong></a>
    <div id="topic"></div>
    ${w(`mine`,`Mô phỏng của tôi`,`Plus`,`primary`)}
    ${w(`library`,``,`Ellipsis`,`ghost`,`Mở ví dụ, lịch và các mô phỏng đã lưu`)}
  </div>
  <section class="lifeStage">
    <div class="worlds">
      <div id="scene" class="parallel" aria-label="Hai cuộc sống cùng thời điểm"></div>
      <div class="divide"></div>
      <div id="pathLabels"></div>
      <div id="activities"></div>
      <div id="graphics" role="alert"></div>
    </div>
    <div id="lifeDock">
      <div class="lifeRow">
        <div class="lifeDate">
          ${w(`yesterday`,``,`ChevronLeft`,`ghost`,`Ngày trước`)}
          <label>${D(`CalendarDays`)}<span id="watchDate"></span><input type="date" name="watch" aria-label="Đến ngày"></label>
          ${w(`tomorrow`,``,`ChevronRight`,`ghost`,`Ngày sau`)}
        </div>
        <div id="dayPlay"></div>
        <div id="pauseLife"></div>
      </div>
      <div class="dayStrip">
        <output id="hour" for="hourRange"></output>
        <input id="hourRange" type="range" min="0" max="1439" step="1" aria-label="Giờ trong ngày">
      </div>
      <div id="hourMarks">${[0,3,6,9,12,15,18,21].map(e=>`<button data-go="time:`+e+`" style="left:`+e*60/1439*100+`%">`+e+`h</button>`).join(``)}</div>
    </div>
  </section>
  <main id="lifePanel" aria-label="Hai lựa chọn"></main>
  <div id="lifeStatus" role="alert"></div>`}function nt(e,t){return w(`library`,`<span>`+T(e.question)+`</span>`+(t?`<small>Ví dụ</small>`:``)+D(`ChevronDown`,16),void 0,`topicBtn`)}function rt(e){return e.options.map((e,t)=>`<div>${w(`edit:`+t,U(t)+`<span>`+T(e.name)+`</span>`+D(`Pencil`,15),void 0,`pathName`,`Sửa lựa chọn `+(t?`B`:`A`)+` · `+e.name)}</div>`).join(``)}function it(t,r){let{current:i,segment:a}=e(t,r),o=`Thời gian riêng`,s=`Sun`,c=n(r,j).hour;(c<6||c>=22)&&(o=`Ngủ`,s=`MoonStar`),i?.kind===`study`&&(o=t.p.title,s=`Laptop`),a&&(o=a.kind===`work`?`Đi làm`:a.kind===`outbound`?`Đến chỗ làm`:`Về nhà`,s=a.kind===`work`?`BriefcaseBusiness`:`Route`);let l=a??i,u=l?p(l.a,j,`time`)+` – `+p(l.b,j,`time`):``;return`<div><span class="lifeActivity">`+D(s)+`<span>`+T(o)+(u?`<small>`+u+`</small>`:``)+`</span></span></div>`}function q(e,t,n){let r=t.cash-e.cash,i=t.focus-e.focus,a=t.personal-e.personal,o=[];return r&&o.push(`còn `+(r>0?`nhiều`:`ít`)+` hơn `+W(Math.abs(r))),i&&o.push(`dành `+(i>0?`thêm `:`ít hơn `)+G(Math.abs(i))+` cho “`+T(n.goal)+`”`),a&&o.push(`có `+(a>0?`thêm `:`ít hơn `)+G(Math.abs(a))+` thời gian riêng`),o.length?`So với A, chọn B thì bạn `+o.join(`, `)+`.`:`Đến đây, hai hướng có cùng số dư, thời gian cho mục tiêu và thời gian riêng.`}function at(e,t,n,r){let i=n[0][r-1],a=n[1][r-1];function o(e,t,n,r,i){return`<div class="lifeMetric"><span>${D(e,17)}${T(t)}</span>
      <strong class="${n<0?`danger`:``}">${i(n)}</strong>
      <strong class="${r<0?`danger`:``}">${i(r)}</strong></div>`}let s=[i,a].map((e,t)=>e.first?w(`date:`+e.first,U(t)+`<span>Thiếu tiền từ `+K(e.first)+` · Cần thêm `+W(-e.low)+` để đủ cả kỳ</span>`+D(`ChevronRight`),void 0,`shortCash`):``).join(``),c=t.switchAt>1?`B đi theo A đến hết tháng `+(t.switchAt-1)+`. `:``,l=ue(t)?(t.shock>r?`Sắp tới · `:``)+`Tháng `+t.shock+` · `+[t.expense?`Chi thêm `+W(t.expense):``,t.unpaid?`Mất thu nhập`:``].filter(Boolean).join(` + `):``;return`<div class="monthHeader">
      <h1>Sau ${r} tháng</h1>${w(`math`,`Cách tính`,`CircleHelp`,`textlink`)}
    </div>
    <div class="monthPick" aria-label="Tua theo tháng">
      ${n[0].map((e,t)=>`<button class="${t+1===r?`here`:``}" aria-label="Tháng ${t+1}" aria-pressed="${t+1===r}" data-go="month:${t+1}">${t+1}</button>`).join(``)}
    </div>
    <div class="lifeUntil">Từ ${p(n[0][0].days[0].start,j,`date`)} đến ${p(i.days.at(-1).start,j,`date`)}</div>
    <div id="figures">
      <div class="lifeMetric"><span>Tổng dự kiến</span>${U(0)}${U(1)}</div>
      ${o(`Wallet`,`Tiền còn lại`,i.cash,a.cash,W)}
      ${o(`Target`,e.goal,i.focus,a.focus,G)}
      ${o(`BriefcaseBusiness`,`Làm việc`,i.work,a.work,G)}
      ${o(`Sun`,`Thời gian riêng`,i.personal,a.personal,G)}
      ${o(`Route`,`Đi lại`,i.travel,a.travel,G)}
    </div>
    <p class="meaning">${c}${q(i,a,e)}</p>
    ${s}
    <div class="tryActions">
      ${l?`<div class="changeNote">`+T(l)+`</div>`:``}
      ${w(`experiment`,l||c?`Sửa tình huống`:`Thử biến cố hoặc đổi hướng`,`Zap`,`wide trial`)}
      ${l||c?w(`reset`,`Về tình huống ban đầu`,`RotateCcw`,`textlink`):``}
      ${w(`choose`,`Thử một tuần ngoài đời`,`CalendarCheck`,`wide primary`)}
    </div>`}function ot(e,t,n){let r=t.map(e=>e[n-1]),i=(e,t)=>[e,...r.map(t)];return`<p>Hai hướng cùng bắt đầu với ${v(e.savings)}. Chi phí chung là ${v(e.cost)} mỗi tháng. Mỗi kỳ tính từ ngày bắt đầu đến trước ngày tương ứng tháng sau.</p>
    ${y([`Sau `+n+` tháng`,`A`,`B`],[i(`Tổng thu`,e=>v(e.income)),i(`Tổng chi`,e=>v(e.spent)),i(`Còn lại`,e=>v(e.cash)),i(`Thấp nhất`,e=>v(e.low)),i(`Làm việc`,e=>G(e.work)),i(`Đi lại`,e=>G(e.travel)),i(T(e.goal),e=>G(e.focus)),i(`Thời gian riêng`,e=>G(e.personal))])}
    <p>Chi ban đầu và phát sinh tính vào đầu kỳ. Chi thường xuyên chia đều từng ngày. Tiền về cuối kỳ, sau khoản chi ngày cuối. Số dư âm là phần còn thiếu.</p>
    <h3>Tiền còn lại cuối tháng</h3>
    ${y([`Tháng`,`A`,`B`],t[0].slice(0,n).map((e,n)=>[w(`month:`+(n+1),String(n+1)),v(e.cash),v(t[1][n].cash)]))}
    <p>Mỗi ngày dành 8 giờ ngủ từ 22h. Thời gian riêng gồm cả ăn uống, việc nhà và nghỉ ngơi. Hoạt động bắt đầu lúc 8h, tính từ thứ Hai mỗi tuần. Quán cà phê và bàn học minh họa công việc và mục tiêu của bạn.</p>
    <p>Đây là kịch bản theo số bạn nhập. Thu nhập cố định cho từng hướng. Số giờ luyện tập chỉ đo thời gian dành cho mục tiêu.</p>
    ${r.map((e,t)=>`<details><summary>Sổ thu chi `+(t?`B`:`A`)+`</summary>`+y([`Ngày`,`Khoản`,`Số dư`],e.rows.map(e=>[K(e.at),T(e.label)+`<br>`+v(e.value),v(e.balance)]))+`</details>`).join(``)}
    ${w(`home`,`Về so sánh`,`ArrowLeftRight`,`wide primary`)}`}function st(e,t){let n=e.flatMap(B).filter(e=>e.kind===`study`).reduce((e,t)=>e+O(t),0);return`<p>${e.length} ngày từ ${K(e[0].start)} · ${T(t)} dự kiến ${G(n)}.</p>
    <ul class="trialDays">${e.map(e=>{let n=B(e).map(n=>p(n.a,j,`time`)+` – `+p(n.b,j,`time`)+` `+(n.kind===`study`?T(t):e.travel?`Đi làm và đi lại`:`Đi làm`));return`<li><b>`+K(e.start)+`</b><span>`+(n.join(`<br>`)||`Thời gian riêng`)+`</span></li>`}).join(``)}</ul>`}var J=(e,t,n)=>_(e,t,n,`text`,`required maxlength="64"`);function Y(e,t,n,r,i,a=0){return`<label>${t}<input required type="number" name="${e}" value="${n}" min="${a}" max="${r}" step="${i}"></label>`}var X=(e,t,n)=>Y(e,t,n/1e6,1e5,.001),Z=e=>Math.round(C(e)*1e6);function Q(e,t=`home`){return`<div class="lifeRow"><h1 tabindex="-1">`+e+`</h1>`+w(t,``,`X`,`ghost`,`Đóng`)+`</div>`}function ct(e,t,n,r=!1){let i=t>0,a=e.options[t-1],o=i?`Lựa chọn `+(t===1?`A`:`B`):`Nếu mình chọn khác đi?`,s=n||t===2?`Xem hai cuộc sống`:`Tiếp theo · Lựa chọn `+(t===0?`A`:`B`);return Q(o)+`<form id="lifeSetup">
    ${n?``:`<small>`+(t+1)+` / 3 · Thay các số gợi ý bằng số của bạn.</small>`}
    ${i?$(a,e.goal,r):`
      ${J(`question`,`Bạn đang phân vân điều gì?`,e.question)}
      ${J(`goal`,`Bạn muốn dành thời gian cho việc gì?`,e.goal)}
      ${_(`date`,`Bắt đầu từ ngày`,e.date,`date`,`min="2000-01-01" max="2098-12-31" required`)}
      <div class="moneyNote">Triệu đồng · 0,5 = 500.000 ₫</div>
      <div class="lifePair">
        ${X(`savings`,`Tiền đang có`,e.savings)}
        ${X(`cost`,`Chi chung / tháng`,e.cost)}
      </div>
      <small>Chi chung gồm những khoản giống nhau ở cả hai hướng.</small>
      ${b(`noMoney`,`Chỉ so thời gian, đặt mọi khoản tiền về 0`,r)}`}
    <div class="formIssue" role="alert"></div>
    <div class="lifeRow submitLife">
      ${t&&!n?w(`back`,`Quay lại`,`ChevronLeft`,`ghost`):``}
      <button class="primary">${s}${D(`ArrowRight`)}</button>
    </div>
    <small>Khi xem kết quả, bản mô phỏng được lưu trong trình duyệt trên máy này.</small>
  </form>`}function $(e,t,n){let r=e.days+` ngày/tuần · `+e.travel+` phút đi một chiều`;return`${J(`name`,`Tên lựa chọn`,e.name)}
    <div ${n?`hidden`:``}>
    <div class="moneyNote">Triệu đồng mỗi tháng</div>
    <div class="lifePair">
      ${X(`income`,`Thu nhập`,e.income)}
      ${X(`extra`,`Chi ngoài khoản chung`,e.extra)}
    </div>
    </div>
    <div class="moneyNote">Một ngày điển hình</div>
    <div class="lifePair">
      ${Y(`work`,`Giờ đi làm`,e.work/60,14,.25)}
      ${Y(`focus`,`Giờ cho `+T(t),e.focus/60,14,.25)}
    </div>
    ${b(`first`,`Làm mục tiêu cá nhân trước khi đi làm`,e.first)}
    <details class="moreLife">
      <summary><span id="dailyNote">${r}</span><small id="feeNote" ${n?`hidden`:``}>Chi ban đầu · ${W(e.upfront)}</small></summary>
      <div class="lifePair">
        ${Y(`travel`,`Phút đi một chiều`,e.travel,240,1)}
        ${Y(`days`,`Ngày / tuần từ thứ Hai`,e.days,7,1,1)}
      </div>
      <div ${n?`hidden`:``}>${X(`upfront`,`Chi một lần khi bắt đầu (triệu đồng)`,e.upfront)}</div>
      <small>Ngày bắt đầu lúc 8h. Có tối đa 14 giờ cho các hoạt động trên, gồm đi và về.</small>
    </details>`}function lt(e,t){if(t===0){let t=R.safeParse({...e,date:m(`date`),question:m(`question`),goal:m(`goal`),savings:Z(`savings`),cost:Z(`cost`)});if(!t.success)throw Error(`Nhập câu hỏi, mục tiêu và ngày bắt đầu hợp lệ.`);if(h(`noMoney`)){t.data.cost=0,t.data.savings=0;for(let e of t.data.options)e.income=e.extra=e.upfront=0}return t.data}let n=L.safeParse({name:m(`name`),income:Z(`income`),extra:Z(`extra`),upfront:Z(`upfront`),first:h(`first`),work:Math.round(C(`work`)*60),focus:Math.round(C(`focus`)*60),travel:C(`travel`),days:C(`days`)});if(!n.success){let e=n.error.issues[0];throw Error(e.code===`custom`?e.message:`Kiểm tra tên lựa chọn và các số vừa nhập.`)}let r=structuredClone(e);return r.options[t-1]=n.data,r}function ut(e){return Q(`Nếu có thay đổi?`)+`<form id="tryChange">
    <h3>${U(1)} Đổi hướng giữa chừng</h3>
    <p>Bắt đầu giống A, sau đó chuyển sang B. Để tháng 1 nếu bạn muốn thử B ngay từ đầu.</p>
    ${Y(`switchAt`,`Chuyển sang B từ tháng thứ`,e.switchAt,12,1,1)}
    <h3>${D(`Zap`)} Biến cố cho cả hai hướng</h3>
    <div class="lifePair">
      ${Y(`shock`,`Xảy ra ở tháng thứ`,e.shock,12,1,1)}
      ${X(`expense`,`Chi thêm (triệu đồng)`,e.expense)}
    </div>
    ${b(`unpaid`,`Tháng đó làm việc nhưng không được trả tiền`,e.unpaid)}
    <div class="lifeRow">${w(`costly`,`Tốn thêm 5 triệu`,void 0,`outline`)}${w(`lose`,`Mất một kỳ lương`,void 0,`outline`)}</div>
    <div class="formIssue" role="alert"></div>
    <button class="primary">Xem điều gì thay đổi ${D(`ArrowRight`)}</button>
    ${w(`reset`,`Bỏ các thay đổi`,`RotateCcw`,`textlink`)}
  </form>`}function dt(){return ae.parse({switchAt:C(`switchAt`),shock:C(`shock`),expense:Z(`expense`),unpaid:h(`unpaid`)})}function en(){let e=E(`#app`);e.className=`lives`,e.innerHTML=tt();let t=E(`#lifePanel`),r=de(),i=oe(),c=E(`[name=watch]`),l=E(`#hourRange`),u=r.items[0],d=u?.decision??i[0],f=u?.experiment??z(),m,h=3,_=0,v=600,y,b,x,S=0,te=0,O=0,k=!0,A=!1,M=[],N=0,P,F=0,I=!1,L=!1,R=()=>m[0][h-1].days[_],ae=()=>{let e=E(`#lifeStatus`);e.textContent=r.warning,r.warning&&(e.innerHTML+=` `+w(`dismiss`,`Đóng`))};function V(e){let t=r.put(e);return ae(),t&&(u=e),t}function H(e,n){let r=e===`edit`||e===`test`;E(`.lifeDate`).inert=r,E(`#pathLabels`).inert=r,t.innerHTML=n,t.scrollTop=0,e!==`home`&&(q(),t.querySelector(`h1`)?.focus({preventScroll:!0}),matchMedia(`(max-width:850px)`).matches&&t.scrollIntoView({block:`start`}))}function et(){H(`home`,at(d,f,m,h)),e.scrollTop&&=0}function G(){let e=r.items.map((e,t)=>w(`open:`+t,T(e.decision.question)+`<small>`+T(e.decision.options[0].name)+` / `+T(e.decision.options[1].name)+`</small>`,void 0,`lifeList`)).join(``);H(`library`,Q(`Bạn muốn thử điều gì?`)+w(`mine`,`Tạo mô phỏng của tôi`,`Plus`,`primary wide`)+`<h3>Thử ngay với ví dụ</h3>`+i.map((e,t)=>w(`sample:`+t,T(e.question)+D(`ChevronRight`),void 0,`lifeList`)).join(``)+(e?`<h3>Đã lưu trên máy</h3>`+e:``)+`<h3>Công cụ khác</h3><a class="lifeList" href="?plan">Xếp lịch một việc `+D(`CalendarDays`)+`</a><a class="lifeList" href="?advanced">Mô phỏng nâng cao `+D(`Settings2`)+`</a>`)}function K(){E(`#dayPlay`).innerHTML=w(`playDay`,A?`Dừng xem`:`Xem một ngày`,A?`Pause`:`Play`,`outline`),E(`#pauseLife`).innerHTML=w(`pause`,``,k?`Pause`:`Play`,`ghost`,k?`Tạm dừng nhân vật`:`Cho nhân vật chuyển động`)}function q(){A&&(A=!1,K())}function J(e){O=0,v=e;let t=R().start+v;l.value=String(v),l.setAttribute(`aria-valuetext`,a(v)),l.style.setProperty(`--at`,v/1439*100+`%`),E(`#hour`).textContent=a(v),E(`#activities`).innerHTML=it(y,t)+it(b,t),x?.render(y,t,!0,b)}function Y(e){q(),_=e;let t=R(),n=m[1][h-1].days[_];y=ce(t,d.goal),b=ce(n,d.goal),E(`#pathLabels`).innerHTML=rt(d),c.value=t.date,E(`#watchDate`).textContent=p(t.start,j).split(` · `)[0]+`/`+t.date.slice(0,4),E(`[data-go=yesterday]`).disabled=c.value===c.min,E(`[data-go=tomorrow]`).disabled=c.value===c.max,J(v)}function X(e,t){h=e;let n=m[0][h-1].days.findIndex((e,n)=>t===void 0?e.active&&m[1][h-1].days[n].active:e.start===t);Y(Math.max(0,n)),et()}function Z(e){let t=m[0].findIndex(t=>t.days.some(t=>t.start===e));t>=0&&X(t+1,e)}function $(e,t,n,r=3){d=e,f=t,u=n,m=function(e,t){let n=o.PlainDate.from(e.date),r=Array.from({length:13},(e,t)=>n.add({months:t}));return[se(e,t,0,r),se(e,t,1,r)]}(e,t),c.min=e.date,c.max=m[0][11].days.at(-1).date,E(`#topic`).innerHTML=nt(e,!n),X(r),J(ie(y,b,R().start))}function en(e){P=structuredClone(d),L=!1,I=e>=0,F=e+1,H(`edit`,ct(P,F,I))}function tn(e,t){let n;u&&(n={id:u.week?crypto.randomUUID():u.id,decision:d,experiment:e},!V(n))||$(d,e,n,t)}function nn(){let e=d.options.map((e,t)=>w(`week:`+t,U(t)+T(e.name)+D(`ChevronRight`),void 0,`lifeList`)).join(``);H(`choose`,Q(`Bạn muốn thử hướng nào?`)+`<p>Lấy 7 ngày đầu từ `+p(m[0][0].days[0].start,j,`date`)+`. Bạn có thể tải lịch và ghi lại kết quả.</p>`+(f.switchAt>1?`<p>B bắt đầu giống A và đổi từ tháng `+f.switchAt+`.</p>`:``)+e+(u?.week?w(`review`,`Xem tuần đã chọn`,`NotebookPen`,`wide outline`):``)+w(`mine`,`Đổi ngày bắt đầu`,`CalendarDays`,`textlink`))}function rn(){let e=u.week,t=le(m[e.side],e.start),n=t.reduce((e,t)=>e+t.focus,0),r=(e.actual??0)-n,i=r===0?`Đúng như dự kiến.`:(r>0?`Nhiều hơn `:`Ít hơn `)+s(Math.abs(r))+` so với dự kiến.`;H(`week`,Q(`Tuần của bạn · `+(e.side?`B`:`A`))+st(t,d.goal)+(t.some(e=>B(e).length)?w(`calendar`,`Tải lịch 7 ngày (.ics)`,`Download`,`wide primary`):``)+`<form id="reality"><h3>Đối chiếu cuối tuần</h3><label>Số giờ thực tế cho `+T(d.goal)+`<input type="number" min="0" max="112" step="0.25" name="actual" required value="`+(e.actual===null?``:e.actual/60)+`"></label>`+(e.actual===null?``:`<p class="meaning">`+i+`</p>`)+`<button class="outline">Lưu số giờ thực tế</button></form>`+w(`home`,`Trở về mô phỏng`,`ArrowLeftRight`,`wide`))}function an(e){let[t,a]=e.split(`:`),o=Number(a);switch(t){case`home`:et();break;case`library`:G();break;case`sample`:$(i[o],z());break;case`open`:{let e=r.items[o];$(e.decision,e.experiment,e);break}case`dismiss`:E(`#lifeStatus`).replaceChildren();break;case`mine`:en(-1);break;case`edit`:en(o);break;case`back`:F--,H(`edit`,ct(P,F,!1,L));break;case`month`:X(o);break;case`date`:{let e=n(o,j);Z(e.startOfDay().epochMilliseconds/6e4),J(e.hour*60+e.minute);break}case`time`:q(),J(o*60);break;case`yesterday`:Z(R().start-1440);break;case`tomorrow`:Z(R().start+1440);break;case`math`:H(`math`,Q(`Tiền và thời gian`)+ot(d,m,h));break;case`experiment`:H(`test`,ut(f));break;case`costly`:E(`[name=expense]`).value=`5`;break;case`lose`:E(`[name=unpaid]`).checked=!0;break;case`reset`:tn(z(),h);break;case`choose`:nn();break;case`week`:{let e=o===0?0:1;if(u?.week?.side!==e){if(!V({id:u?.week?crypto.randomUUID():u?.id??crypto.randomUUID(),decision:d,experiment:f,week:{side:e,start:m[e][0].days[0].start,actual:null}}))return;E(`#topic`).innerHTML=nt(d,!1)}rn();break}case`review`:rn();break;case`calendar`:{let e=u.week,t=le(m[e.side],e.start).flatMap(B);ne(`tuan-cua-toi.ics`,g({id:u.id,at:Date.now(),tasks:t},d.goal));break}case`playDay`:if(A){q();break}M=re(y,b,R().start),A=!0,N=0,J(M[0]),K();break;case`pause`:q(),(k=!k)&&x&&(x.settings.reduced=!1),K()}}e.onclick=e=>{let t=e.target.closest(`[data-go]`)?.dataset.go;t&&an(t)},t.addEventListener(`invalid`,e=>{let t=e.target.closest(`details`);t&&(t.open=!0)},!0),t.oninput=e=>{let t=e.target,n=t.form;if(n&&n.id===`lifeSetup`){if(t.name===`noMoney`)for(let e of[`cost`,`savings`]){let r=n.querySelector(`[name=`+e+`]`);t.checked&&(r.dataset.previous=r.value),r.value=t.checked?`0`:r.dataset.previous??`0`,r.readOnly=t.checked}F>0&&(t.name===`work`&&t.value===`0`&&(E(`[name=travel]`).value=`0`),E(`#dailyNote`).textContent=n.days.value+` ngày/tuần · `+n.travel.value+` phút đi một chiều`,E(`#feeNote`).textContent=`Chi ban đầu · `+W(Math.round(Number(n.upfront.value)*1e6)))}},e.onsubmit=e=>{e.preventDefault();let t=e.target;try{if(t.id===`lifeSetup`){if(F===0&&(L=E(`[name=noMoney]`).checked),P=lt(P,F),!I&&F<2)F++,H(`edit`,ct(P,F,!1,L));else{let e=I?f:z(),t={id:crypto.randomUUID(),decision:P,experiment:e};V(t)&&$(P,e,t,h)}}else if(t.id===`tryChange`){let e=dt();tn(e,Math.max(h,e.switchAt,ue(e)?e.shock:1))}else t.id===`reality`&&u?.week&&V({...u,week:{...u.week,actual:Math.round(C(`actual`)*60)}})&&rn()}catch(e){let n=t.querySelector(`.formIssue`);n&&(n.textContent=e instanceof Error?e.message:`Kiểm tra các số vừa nhập.`,n.scrollIntoView({block:`nearest`}))}},l.oninput=()=>{q(),J(+l.value)},c.onchange=()=>{c.value&&c.validity.valid&&Z(ee(c.value,j))},e.addEventListener(`keydown`,e=>{e.key===`Escape`&&(q(),et())});function on(e){S=requestAnimationFrame(on);let t=(e-te)/1e3;t<1/32||(te=e,document.hidden||t>1||(O+=t,A&&O>=3.5&&(N+1===M.length?q():J(M[++N])),x&&(k&&!x.settings.reduced?(t>.045&&x.measure(t),x.render(y,function(e,t){return e+t%60/60}(R().start+v,O),!1,b)):x.dirty()&&x.render(y,R().start+v,!0,b))))}return $(d,f,u),ae(),{dispatch:null,start:t=>{(x=t)?(x.settings.mode=3,k=!x.settings.reduced,J(v)):e.classList.add(`noWebGL`),K(),S=requestAnimationFrame(on)},dispose:()=>{cancelAnimationFrame(S),x?.dispose()}}}export{en as futures};