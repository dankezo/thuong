function alertTools(){
 return '<div class="alertShortcuts">'+btn('remind',icon('bell-ring',17)+tr('Giờ nhắc','Reminder time'),'soft')+(mailReady?btn('email',icon('mail',17)+tr('Nhắc qua email','Email reminders'),'soft'):btn('calendarFile',icon('calendar-days',17)+tr('Lịch điện thoại','Phone calendar'),'soft'))+'</div>'
}
function emailKey(){return KEY+'-mail'}
function mailState(){try{return JSON.parse(localStorage.getItem(emailKey())||'null')}catch{return null}}
const mailReady=!!MAIL_BASE
function mailJobs(at){
 const [hour,minute]=at.split(':').map(Number),days=new Map()
 for(const {day} of reminders(db)){
 const date=dateObj(day);date.setHours(hour,minute,0,0)
 const due=date.getTime()
 if(due<Date.now()||!Number.isFinite(due))continue
 const row=days.get(day)||[day,due,0]
 row[2]=Math.min(1000,row[2]+1);days.set(day,row)
 }
 return Array.from(days.values()).sort((a,b)=>a[1]-b[1])
}
async function mailCall(route,body,token){
 if(!mailReady)throw Error('disabled')
 const result=await fetch(MAIL_BASE+'/'+route,{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',keepalive:route==='stop',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({...body,lang:english?'en':'vi'})})
 if(!result.ok)throw Error(String(result.status))
 return result.json()
}
function forgetEmail(){
 const state=mailState()
 if(state?.token&&mailReady)mailCall('stop',{},state.token).catch(()=>{})
 localStorage.removeItem(emailKey())
}
let mailQueue=Promise.resolve(),mailDelay
function syncEmail(){
 if(!mailReady||!mailState()?.token)return
 clearTimeout(mailDelay)
 mailDelay=setTimeout(()=>{
 mailQueue=mailQueue.catch(()=>{}).then(async()=>{
 let state=mailState()
 if(!state?.token)return
 const jobs=mailJobs(state.at)
 if(!state.error&&JSON.stringify(jobs)===state.snapshot&&state.lang===english)return
 try{
 await mailCall('schedule',{jobs},state.token)
 state={...state,snapshot:JSON.stringify(jobs),error:false,lang:english}
 }catch(e){
 if(e.message==='401'){if(state.token===mailState()?.token)localStorage.removeItem(emailKey());return}
 state.error=true
 }
 if(state.token===mailState()?.token)localStorage.setItem(emailKey(),JSON.stringify(state))
 })
 },400)
}
window.addEventListener('online',syncEmail)
window.addEventListener('pageshow',()=>{if(mailReady&&typeof db!=='undefined')syncEmail()})
function openEmail(){
 const title=tr('Nhắc qua email','Email reminders'),state=mailState()
 const at=state?.at||db.at
 const helper=tr('Mỗi ngày có lịch, bạn nhận một email tổng hợp. Email chỉ ghi số lời nhắc.','On days with reminders you’ll receive one email with the total count.')
 const timeInput=field(tr('Giờ nhận email','Delivery time'),'delivery',at,'time','required')
 const back=btn('alerts',tr('Quay lại thông báo','Back to notifications'),'link wide')
 if(!mailReady){
 const count=mailJobs(at)[0]?.[2]||1
 show(title,'<p class="hint">'+tr('Tính năng này đang được thiết lập. Thương chưa gửi email.','Email delivery is not connected yet.')+'</p><div class="mailPreview"><small>'+tr('Email mẫu','Sample email')+'</small><b>'+tr('Thương · Lịch nhắc hôm nay','Thương · Your reminders')+'</b><p>'+tr('Hôm nay bạn có '+count+' lời nhắc. Mở Thương trên thiết bị đã đặt lịch để xem chi tiết.','You have '+count+' reminder'+(count===1?'':'s')+' today. Open Thương on your usual device for details.')+'</p></div>'+btn('remind',tr('Đặt nhắc trên trình duyệt','Set browser reminders'),'primary wide')+back)
 return
 }
 let id='',address=state?.email||'',hour=at
 const disclaimer=tr('Khi xác nhận, bạn đồng ý gửi email, thời điểm và số lời nhắc của 365 ngày tới tới Cloudflare và dùng Resend để gửi thư. Lần xác nhận gần nhất thay thế lịch trên thiết bị khác. Có thể hủy bất cứ lúc nào.','By confirming, you agree to store your email, reminder times and counts for the next 365 days with Cloudflare and receive mail through Resend. This replaces any schedule for this address. Unsubscribe anytime.')
 const view=()=>{
 const html=state?
 '<p>'+h(address)+'</p>'+timeInput+(state.error?'<p class="hint">'+tr('Chưa cập nhật được lịch. Hãy lưu lại.','Updates pending. Please save again.')+'</p>':''):
 id?'<p>'+tr('Nhập mã đã gửi đến ','Enter the code sent to ')+h(address)+'</p>'+field(tr('Mã xác nhận','Verification code'),'otp','','text','inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required')+'<small>'+tr('Mã có hiệu lực trong 10 phút.','Valid for 10 minutes.')+'</small>':
 field('Email','mail',address,'email','required autocomplete="email" maxlength="254" placeholder="you@example.com"')+timeInput+'<small>'+disclaimer+'</small>'
 const action=state?tr('Lưu giờ nhận','Save time'):id?tr('Xác nhận','Confirm'):tr('Gửi mã xác nhận','Send code')
 show(title,'<form id="mailForm"><p>'+helper+'</p>'+html+'<small role="status" id="mailResult"></small><button class="primary">'+action+'</button>'+(state?btn('stopMail',tr('Ngừng nhận email','Unsubscribe'),'link'):id?btn('retryMail',tr('Nhập lại email hoặc gửi mã mới','Edit email or request another code'),'link'):'')+'</form>'+back)
 const form=$('#mailForm'),result=$('#mailResult')
 if(form.elements.delivery)form.elements.delivery.value=hour
 function report(error){result.textContent=error.message==='429'?tr('Đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.','Too many requests. Try again later.'):error.message==='401'?tr('Mã không đúng hoặc đã hết hạn.','Invalid or expired code.'):tr('Chưa kết nối được. Vui lòng thử lại.','Could not connect. Try again.')}
 const retry=form.querySelector('[data-a=retryMail]'),stop=form.querySelector('[data-a=stopMail]')
 if(retry)retry.onclick=()=>{id='';view()}
 if(stop)stop.onclick=()=>confirmAction(tr('Ngừng nhận email?','Stop reminders?'),tr('Lịch trong ứng dụng vẫn được giữ nguyên.','This keeps your calendar intact.'),async()=>{
 try{await mailCall('stop',{},state.token);localStorage.removeItem(emailKey());sheet.close();toast(tr('Đã ngừng gửi email','Unsubscribed'))}catch(e){report(e)}
 },tr('Ngừng gửi','Stop'))
 form.onsubmit=async e=>{
 e.preventDefault()
 const submit=form.querySelector('.primary')
 if(submit.disabled)return
 submit.disabled=true;result.textContent=tr('Đang xử lý…','Please wait…')
 try{
 if(form.elements.delivery)hour=form.elements.delivery.value
 if(!id&&!state){
 address=form.elements.mail.value.trim()
 id=(await mailCall('request',{email:address})).id
 if(form.isConnected&&sheet.open)view()
 return
 }
 const jobs=mailJobs(hour)
 const {token}=state?(await mailCall('schedule',{jobs},state.token),state):await mailCall('verify',{id,code:form.elements.otp.value,jobs})
 localStorage.setItem(emailKey(),JSON.stringify({email:address,token,at:hour,snapshot:JSON.stringify(jobs),lang:english}))
 if(form.isConnected&&sheet.open)sheet.close()
 toast(tr('Đã lưu lịch gửi email','Email schedule saved'))
 }catch(error){report(error)}finally{submit.disabled=false}
 }
 }
 view()
}
