function field(label,key,v='',type='text',extra=''){
 return `<label>${label}<input name="${key}" type="${type}" value="${h(v)}" ${extra}></label>`
}
function select(label,key,values,v){
 return `<label>${label}<select name="${key}">${Object.entries(values).map(([k,t])=>`<option value="${h(k)}" ${String(v)===k?'selected':''}>${h(t)}</option>`).join('')}</select></label>`
}
const check=(key,title,on)=>`<label class="check"><input name="${key}" type="checkbox" ${on?'checked':''}>${title}</label>`
function form(title,body,save,remove){
 show(title,`<form>${body}<footer>${remove?ico('delete','trash-2','Xóa mục','danger'):''}${btn('close','Hủy','soft')}<button class="primary">Lưu lại</button></footer></form>`)
 addressHelp()
 if(remove)$('[data-a="delete"]').onclick=()=>confirmAction('Xóa mục này?','Thao tác này không thể hoàn tác.',remove)
 $('form').onsubmit=ev=>{
 ev.preventDefault()
 let o=Object.fromEntries(new FormData(ev.target))
 for(let k in o)o[k]=o[k].trim()
 if(['title','me','her'].some(k=>k in o&&!o[k]))return toast('Hãy nhập đầy đủ tên')
 save(o)
 }
}
function commit(msg='Đã lưu thay đổi'){
 localStorage.setItem(KEY,JSON.stringify(db));sheet.close();render();syncExtension();markDirty();toast(msg);checkNow()
}
function profile(){
 form('Hồ sơ hai đứa',`<div class="portraits"><img src="${look('boy')}.webp" alt="">${img('like')}<img src="${look('girl')}.webp" alt=""></div>`+btn('persona',icon('user-round')+' Info & avatar hai đứa','soft')+
 field('Tên bạn','me',db.me,'text','required maxlength="28"')+field('Tên người yêu','her',db.her,'text','required maxlength="28"')+
 field('Ngày bắt đầu yêu','start',db.start,'date','required min="1900-01-01" max="'+today+'"')+check('ann','Tự thêm kỷ niệm mỗi năm vào lịch',db.ann),
 o=>{Object.assign(db,o,{ann:!!o.ann});commit()})
}
function edit(type,id,fromDay){
 if(type==='note')return noteEditor(id)
 if(id==='cycle')return cyclePanel()
 const old=get(id)||{},cycle=id==='cycle',ann=id==='ann'
 let body='',title=(id?'Chỉnh sửa':'Thêm')+' '+(type==='person'?'liên hệ':types[type].toLowerCase())
 if(cycle)title=db.cycle?'Chỉnh chu kỳ':'Thêm chu kỳ'
 if(ann)title='Kỷ niệm ngày yêu'
 if(old.sample)body+='<p class="hint">Mục mẫu sẽ thành mục cá nhân khi bạn lưu.</p>'
 const names={event:'Tên sự kiện',like:'Nàng thích gì?',hate:'Nàng không thích gì?',place:'Tên địa điểm / hoạt động',gift:'Tên món quà',person:'Họ và tên'}
 body+=field(names[type],'title',old.title||(cycle?'Kỳ kinh dự kiến':''),'text','required maxlength="100" autofocus')
 if(type==='event'){
 if(!cycle&&!ann)body+=select('Loại sự kiện','kind',Object.fromEntries(Object.entries(kinds).filter(([k])=>k!=='cycle').map(([k,v])=>[k,v[1]])),old.kind||'date')
 body+=field(cycle?'Ngày bắt đầu kỳ gần nhất':ann?'Ngày bắt đầu yêu':'Ngày','date',old.date||fromDay||(page==='calendar'?selected:today),'date','required min="1900-01-01" max="'+(cycle||ann?today:'2200-12-31')+'"')
 if(cycle)body+=field('Độ dài chu kỳ (ngày)','interval',old.interval||28,'number','required min="1" max="365"')+'<p class="hint">Ngày dự kiến chỉ là ước tính. Chỉ ghi lại khi nàng đồng ý. Lời nhắc bên ngoài sẽ ẩn tên sự kiện.</p>'
 else if(!ann)body+=select('Lặp lại','repeat',{none:'Không lặp',month:'Hằng tháng',year:'Hằng năm'},old.repeat)
 body+=select('Nhắc tôi','lead',{'-1':'Không nhắc',0:'Đúng ngày',1:'Trước 1 ngày',2:'Trước 2 ngày',3:'Trước 3 ngày',7:'Trước 1 tuần'},old.lead??(selected===today?0:1))
 }
 if(type==='person')body+=select('Mối quan hệ','relation',{'Gia đình':'Gia đình','Bạn bè':'Bạn bè','Người quen':'Người quen'},old.relation||(category!=='all'?category:''))+field('Năm sinh','year',old.year,'number','min="1900" max="'+today.slice(0,4)+'"')+field('Điện thoại','phone',old.phone,'tel','maxlength="25"')
 if(type==='gift')body+=field('Giá dự kiến','price',old.price,'text','maxlength="50"')
 if(type==='gift'||type==='place')body+=field('Địa chỉ','address',old.address,'text','maxlength="300"')+field(type==='place'?'Liên kết Google Maps':'Liên kết mua quà hoặc Google Maps','url',old.url,'url','placeholder="https://…" maxlength="2000" pattern="https?://.+"')
 body+=`<label>Ghi chú<textarea name="note" maxlength="3000" placeholder="Viết thêm điều cần nhớ…">${h(old.note)}</textarea></label>`+external(old)
 form(title,body,o=>{
 if(type==='event')o.lead=Number(o.lead)
 if(cycle)db.cycle={...o,interval:Number(o.interval)}
 else if(ann)Object.assign(db,{start:o.date,annTitle:o.title,annLead:o.lead,annNote:o.note})
 else{
 db.items=db.items.filter(x=>x.id!==id)
 db.items.unshift({...o,type,id:id||uid()})
 if(page==='calendar'&&type==='event'&&!id){selected=o.date;month=o.date.slice(0,7)}
 if(page==='people'&&category!=='all'&&type==='person')category=o.relation
 query=''
 }
 commit(id?'Đã cập nhật':'Đã thêm vào '+(type==='event'?'lịch':type==='person'?'danh bạ':'sổ tay'))
 },id&&(!cycle||db.cycle)?()=>{
 if(cycle)db.cycle=null
 else if(ann)db.ann=false
 else db.items=db.items.filter(e=>e.id!==id)
 commit('Đã xóa')
 }:null)
}
function alertList(){
 db.seen=today;localStorage.setItem(KEY,JSON.stringify(db));render()
 let soon=occurrences(db,today,add(today,7))
 show('Thông báo',`<div class="heading"><b>7 ngày tới</b>${link('remind','Cài đặt nhắc lịch')}</div>${soon.map(eventRow).join('')||empty('Tuần này chưa có lịch')}`)
}
function notifySettings(){
 form('Nhắc lịch',field('Giờ nhắc theo giờ địa phương','at',db.at,'time','required')+check('notify','Thông báo khi mở web',db.notify)+check('ext','Nhắc qua tiện ích Chrome / Edge',db.ext)+
 '<p class="hint">Tiện ích có thể nhắc khi đóng tab và trình duyệt vẫn chạy. Chỉ gửi lịch nhắc trong 365 ngày tới, không gửi ghi chú hoặc dữ liệu mẫu. Lưu giờ trước khi xuất lịch email.</p>'+
 options([['extension','download','Tải tiện ích','Chrome / Edge trên máy tính'],['email','mail','Nhắc qua Gmail','Tạo lịch gửi bằng tài khoản Google của bạn']]),async o=>{
 if(o.notify&&(!('Notification' in window)||await Notification.requestPermission()!=='granted')){toast('Trình duyệt chưa cho phép thông báo');return}
 let disable=db.ext&&!o.ext
 db.at=o.at;db.notify=!!o.notify;db.ext=!!o.ext
 if(disable)postSchedule([])
 commit(db.ext&&!extensionHere?'Đã lưu. Cài tiện ích rồi tải lại trang.':'Đã lưu giờ nhắc')
 })
}
let extensionHere=false
function postSchedule(entries){if(location.origin!=='null')window.postMessage({source:'thuong-plan',entries,at:db.at},location.origin)}
function syncExtension(){if(db.ext&&extensionHere)postSchedule(reminders(db))}
window.addEventListener('message',e=>{if(e.source===window&&e.origin===location.origin&&e.data?.source==='thuong-installed'){extensionHere=true;syncExtension()}})
function extension(){
 show('Tiện ích Chrome / Edge',`<p>${extensionHere?'Đã kết nối với tiện ích.':'Cài tiện ích để nhận lời nhắc khi đóng tab.'}</p><ol><li>Tải và giải nén tệp ZIP.</li><li>Mở <b>chrome://extensions</b> hoặc <b>edge://extensions</b>. Bật Chế độ dành cho nhà phát triển.</li><li>Chọn Tải tiện ích đã giải nén và chọn thư mục chứa manifest.json.</li><li>Tải lại trang Thương, bật nhắc qua tiện ích và lưu lại.</li></ol><a class="primary" download href="Thuong-extension.zip">${icon('download')}Tải tiện ích</a>${btn('remind','Quay lại','soft wide')}`)
}
function emailCode(){
 const tasks=reminders(db).map(e=>[e.day,e.text])
 return `// Thương • Lịch nhắc một năm. Chỉ gửi tới chính tài khoản chạy đoạn mã này.
const schedule = ${JSON.stringify(tasks,null,1)};
function setup(){
 const address=Session.getEffectiveUser().getEmail();
 if(!address)throw Error("Không tìm thấy địa chỉ Google");
 PropertiesService.getScriptProperties().setProperty('to',address);
 for (const t of ScriptApp.getProjectTriggers()) if(t.getHandlerFunction()==='notify')ScriptApp.deleteTrigger(t);
 ScriptApp.newTrigger('notify').timeBased().everyDays(1).atHour(${+db.at.slice(0,2)}).nearMinute(${+db.at.slice(-2)}).inTimezone('${Intl.DateTimeFormat().resolvedOptions().timeZone}').create();
}
function notify(){
 const today=Utilities.formatDate(new Date(),'${Intl.DateTimeFormat().resolvedOptions().timeZone}','yyyy-MM-dd');
 const lines=schedule.filter(row=>row[0]===today).map(row=>row[1]);
 if(lines.length)MailApp.sendEmail(PropertiesService.getScriptProperties().getProperty('to'),'Thương · Lịch nhắc của bạn',lines.join('\\n'));
}`
}
function email(){
 show('Nhắc qua Gmail',`<p>Mã này tạo ${reminders(db).length} lời nhắc trong 365 ngày tới, gửi tới chính tài khoản Google của bạn vào khoảng ${db.at}.</p><ol><li>Sao chép mã và mở <a href="https://script.google.com/home" target="_blank" rel="noreferrer">Google Apps Script</a>.</li><li>Tạo dự án mới, thay nội dung tệp bằng mã bên dưới.</li><li>Chọn hàm <b>setup</b>, nhấn Chạy và cấp quyền sau khi kiểm tra mã.</li></ol><p class="hint">Mã chứa ngày và tên sự kiện. Khi đổi lịch hoặc hết một năm, thay mã và chạy lại setup trong cùng dự án. Xóa trình kích hoạt notify để dừng.</p><textarea aria-label="Mã Apps Script" id="code" readonly>${h(emailCode())}</textarea>${btn('copy',icon('copy')+'Sao chép mã','primary wide')}${btn('remind','Quay lại','soft wide')}`)
}
async function checkNow(){
 if(today!==iso(new Date())){today=iso(new Date());render();syncExtension()}
 if(!db.notify||db.ext&&extensionHere||!('Notification'in window)||Notification.permission!=='granted'||new Date().toTimeString().slice(0,5)<db.at)return
 const due=reminders(db).filter(e=>e.day===today&&!db.sent?.includes(e.key))
 if(!due.length)return
 let config={body:due.map(e=>e.text).join('\n'),icon:'icon192.png',tag:'thuong-'+today}
 try{
 let worker=await navigator.serviceWorker?.getRegistration()
 if(worker?.active)await worker.showNotification('Thương',config)
 else new Notification('Thương',config)
 db.sent=[...(db.sent||[]),...due.map(e=>e.key)].slice(-500)
 localStorage.setItem(KEY,JSON.stringify(db))
 }catch{toast('Không thể hiện thông báo trên thiết bị này')}
}
function navigate(k,cat='all'){
 page=k;category=cat;query='';sheet.close();render();window.scrollTo(0,0)
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 const [a,k]=el.dataset.a.split(':')
 switch(a){
 case 'nav':navigate(k);return
 case 'search':show('Tìm kiếm',finder('global')+'<div id="found">'+searchAll('')+'</div>');$('#global').focus();return
 case 'loginLab':location.href='dang-nhap.html#cai-dat';return
 case 'settings':settings();return
 case 'profile':profile();return
 case 'close':sheet.close();return
 case 'cancel':confirmBox.close();return
 case 'add':
 if(page==='notes')return noteEditor()
 if(page==='board')return postEditor()
 if(page==='home'||page==='book'&&category==='all')chooser()
 else edit(page==='people'?'person':page==='calendar'?'event':category)
 return
 case 'new':edit(k);return
 case 'edit':edit(k==='cycle'?'event':get(k).type,k);return
 case 'category':navigate(page==='people'?'people':'book',k);return
 case 'alerts':alertList();return
 case 'remind':notifySettings();return
 case 'extension':extension();return
 case 'email':email();return
 case 'copy':$('#code').select();try{await navigator.clipboard.writeText($('#code').value);toast('Đã sao chép mã')}catch{toast('Dùng lệnh Sao chép với phần mã đã chọn')}return
 case 'mode':calMode=k==='0'?'month':'all';break
 case 'month':{let d=dateObj(month+'-01');d.setMonth(d.getMonth()+Number(k));if(d.getFullYear()<1900||d.getFullYear()>2200)return;selected=iso(d);month=selected.slice(0,7);break}
 case 'day':case 'today':selected=k||today;month=selected.slice(0,7);break
 case 'clear':confirmAction('Xóa các mục mẫu?','Giữ nguyên các mục bạn đã lưu, hồ sơ và ngày lễ.',()=>{db.items=db.items.filter(e=>!e.sample);commit('Đã dọn dữ liệu mẫu')});return
 case 'export':{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='Thuong-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return}
 case 'import':$('#import').click();return
 default:return
 }
 render()
})
document.addEventListener('input',e=>{
 if(e.target.id==='filter'){query=e.target.value;$('#results').innerHTML=result()}
 if(e.target.id==='global')$('#found').innerHTML=searchAll(e.target.value)
})
$('#import').onchange=async e=>{
 let file=e.target.files[0];if(!file)return;e.target.value=''
 try{
 const x=JSON.parse(await file.text()),valid=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&iso(dateObj(s))===s
 if(!Array.isArray(x.items)||!valid(x.start)||x.start>today||typeof x.me!=='string'||typeof x.her!=='string'||!/^\d\d:\d\d$/.test(x.at)||x.cycle&&(!Number.isInteger(x.cycle.interval)||x.cycle.interval<1||!valid(x.cycle.date))||!x.items.every(v=>Object.hasOwn(types,v.type)&&typeof v.title==='string'&&/^[a-f0-9-]{36}$/.test(v.id)&&(v.type!=='event'||valid(v.date)&&Object.hasOwn(kinds,v.kind)&&['month','year','none'].includes(v.repeat))&&(!v.phone||typeof v.phone==='string')))throw Error()
 confirmAction('Thay thế dữ liệu?','Các mục trên thiết bị này sẽ được thay bằng bản sao lưu.',()=>{db={...x,notify:db.notify,ext:db.ext,sent:[]};commit('Đã khôi phục')},'Khôi phục')
 }catch{toast('Không đọc được bản sao lưu')}
}
for(let dialog of [sheet,confirmBox])dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){db=JSON.parse(e.newValue);render()}})
if(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'){
 navigator.serviceWorker?.register('./sw.js').catch(()=>{})
 window.postMessage({source:'thuong-check'},location.origin)
 setInterval(checkNow,60000);setTimeout(checkNow,1500)
}
