// This is a sandbox. Never read notebook data, contact a provider or accept real credentials.
const root=document.querySelector('#steps')
const storageKey='thuong-login-lab-v1'
const providers={google:'Google',facebook:'Facebook',github:'GitHub'}
const identity='minh@example.com'
const svg=n=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>'
const button=(a,label,cls='link')=>'<button type="button" data-test="'+a+'" class="'+cls+'">'+label+'</button>'
const logo=p=>'<img src="signin-'+p+'.svg" alt="">'
const sample='<div class="sample"><img alt="" src="boy3.webp"><div><b>Minh · Tài khoản mẫu</b><small>'+identity+'</small></div></div>'
const action=(a,t)=>button(a,t,'primary')
const back=a=>button(a,svg('chevron-left')+' Quay lại','back')
const guest='<a class="guest" href="./">Tiếp tục không đăng nhập</a>'
const home='<a class="primary" href="./">Vào Thương</a>'
let demo={linked:[],active:false},otp,expires,failures=0,timer,pending,oldPin,returnTo
try{const existing=JSON.parse(sessionStorage.getItem(storageKey));if(existing&&Array.isArray(existing.linked))demo=existing}catch{}
function save(){try{sessionStorage.setItem(storageKey,JSON.stringify(demo))}catch{}}
function view(title,desc,body,prev=''){
 clearInterval(timer)
 root.innerHTML='<section class="step">'+(prev?back(prev):'')+'<h1>'+title+'</h1><p class="lead">'+desc+'</p>'+body+'</section>'
 window.scrollTo(0,0)
}
function start(){
 otp=null;pending=null;oldPin=null
 view('Chào mừng đến với Thương','Đăng nhập thử hoặc tiếp tục với tư cách khách.',
 '<div class="mailField">'+svg('mail')+'<span>'+identity+'</span><small>Email mẫu</small></div>'+
 action('otp','Nhận mã đăng nhập thử')+
 (demo.pin?button('unlock','Mở bằng mã thử đã đặt'):'')+
 '<div class="or">hoặc tiếp tục với</div>'+
 Object.entries(providers).map(([p,label])=>button('provider:'+p,logo(p)+label,'provider')).join('')+guest)
}
function sixDigits(){
 return String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0')
}
const sixForm=(label,actionText)=>'<form autocomplete="off"><label>'+label+'<input type="text" aria-label="'+label+'" class="digits" inputmode="numeric" pattern="[0-9]{6}" required maxlength="6" placeholder="••••••" autocomplete="off"></label><div role="alert" class="error"></div><button type="submit" class="primary">'+actionText+'</button></form>'
function form(handler){
 const el=root.querySelector('input')
 el.oninput=()=>{el.value=el.value.replace(/[^0-9]/g,'').slice(0,6);error('')}
 root.querySelector('form').onsubmit=e=>{e.preventDefault();handler(el.value)}
}
function error(msg){root.querySelector('.error').textContent=msg}
function showOtp(reset=false){
 otp=sixDigits();expires=Date.now()+120000;failures=0
 view(reset?'Khôi phục mã thử':'Kiểm tra hộp thư mẫu','Mã dùng một lần cho '+identity+'. Không có email thật được gửi.',
 '<div class="mailPreview">'+svg('mail')+'<div><small>Hộp thư mẫu</small><b id="testCode">'+otp+'</b></div>'+button('fill','Điền mã')+'</div>'+
 sixForm('Mã xác nhận 6 chữ số','Xác nhận')+
 '<div class="inline"><small id="countdown"></small>'+button(reset?'recover':'otp','Tạo mã mới')+'</div>',reset?'unlock':'start')
 const tick=()=>{
 const n=Math.max(0,Math.ceil((expires-Date.now())/1000))
 document.querySelector('#countdown').textContent=n?'Còn '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'Mã đã hết hạn'
 if(!n){otp=null;clearInterval(timer);document.querySelector('#testCode').textContent='------';root.querySelector('[data-test="fill"]').disabled=true}
 }
 tick();timer=setInterval(tick,500)
 form(code=>{
 if(!otp||Date.now()>=expires)return error('Mã đã hết hạn. Hãy tạo mã mới.')
 if(code!==otp){failures++;if(failures>=5){expires=0;tick();return error('Vui lòng tạo mã mới.')}return error('Mã chưa đúng. Kiểm tra lại hộp thư mẫu nhé.')}
 otp=null;demo.active=true;save();reset?newPin():success('Email')
 })
}
function provider(p,link){
 if(!Object.hasOwn(providers,p))return
 const name=providers[p]
 view((link?'Liên kết với ':'Tiếp tục với ')+name,'Mô phỏng lựa chọn tài khoản. Bạn không cần nhập thông tin '+name+'.',sample+
 '<p class="testNote">Lựa chọn này chỉ cập nhật tài khoản mẫu trong thẻ đang mở. Không gửi dữ liệu cho '+name+'.</p>'+
 action((link?'attach:':'signin:')+p,logo(p)+(link?'Liên kết thử':'Dùng tài khoản mẫu')),link?'settings':'start')
}
function success(method){
 demo.active=true;save()
 view('Chào Minh!','Bạn đã đăng nhập thử bằng '+method+'.',sample+
 '<p class="hint">Sổ tay trên thiết bị vẫn được giữ nguyên. Bản thử không đồng bộ lên máy chủ.</p>'+
 home+button('settings',svg('settings')+' Cài đặt đăng nhập thử','soft')+button('logout','Thử lại từ đầu'))
}
function settings(){
 if(!demo.active)return start()
 view('Cài đặt đăng nhập','Thay đổi cách mở tài khoản mẫu trong thẻ này.',sample+
 '<div class="row">'+svg('key-round')+'<span>Mã PIN thử</span>'+button(demo.pin?'change':'newPin',demo.pin?'Đổi mã':'Tạo mã')+'</div>'+
 Object.entries(providers).map(([p,label])=>'<div class="row">'+logo(p)+'<span>'+label+'</span>'+(demo.linked.includes(p)?button('unlink:'+p,'Gỡ liên kết'):button('link:'+p,'Liên kết'))+'</div>').join('')+
 '<p class="testNote">Đổi mã hoặc gỡ một liên kết không xóa sổ. Email mẫu luôn có thể dùng lại.</p>'+home+button('logout','Đăng xuất thử'))
}
function newPin(){
 if(!demo.active)return start()
 view('Đặt mã PIN thử','Dùng 6 số giả để thử thao tác. Không dùng mã cá nhân hay mã ngân hàng.',sixForm('Mã thử mới','Tiếp tục')+'<p class="testNote">Mã chỉ có tác dụng trong bản mô phỏng và không khóa sổ tay thật.</p>','settings')
 form(code=>{pending=code;confirmPin()})
}
async function digest(code,salt){
 const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+'|'+code))
 return Array.from(new Uint8Array(b)).join('-')
}
function confirmPin(){
 view('Nhập lại mã thử','Xác nhận mã trước khi lưu. Mã cũ vẫn giữ nguyên nếu bạn hủy.',sixForm('Xác nhận mã mới','Lưu mã thử'),'newPin')
 form(async code=>{
 if(code!==pending)return error('Hai mã chưa khớp. Vui lòng nhập lại.')
 const salt=crypto.randomUUID(),hash=await digest(code,salt)
 demo.pin={salt,hash};pending=null;save()
 view('Đã lưu mã thử','Bạn có thể thử mở lại bằng mã mới. Sổ tay không thay đổi.',action('logout','Thử đăng nhập lại')+button('settings','Về Cài đặt'))
 })
}
function unlock(change){
 if(!demo.pin)return start()
 view(change?'Đổi mã PIN':'Mở tài khoản mẫu','Chỉ nhập mã thử bạn đã tạo trong thẻ này.',sixForm(change?'Mã thử hiện tại':'Mã PIN thử',change?'Tiếp tục':'Mở thử')+button('recover','Quên mã thử?'),change?'settings':'start')
 form(async code=>{
 if(await digest(code,demo.pin.salt)!==demo.pin.hash)return error('Mã thử chưa đúng. Bạn có thể khôi phục qua hộp thư mẫu.')
 change?newPin():success('mã PIN')
 })
}
root.addEventListener('click',e=>{
 const btn=e.target.closest('[data-test]');if(!btn)return
 const [a,p]=btn.dataset.test.split(':')
 switch(a){
 case 'start':start();break
 case 'otp':showOtp();break
 case 'fill':if(otp){root.querySelector('input').value=otp;error('');root.querySelector('input').focus()}break
 case 'provider':provider(p,false);break
 case 'signin':case 'attach':
 if(!Object.hasOwn(providers,p))return
 if(!demo.linked.includes(p))demo.linked.push(p)
 save();a==='attach'?settings():success(providers[p]);break
 case 'link':provider(p,true);break
 case 'unlink':demo.linked=demo.linked.filter(n=>n!==p);save();settings();break
 case 'settings':settings();break
 case 'newPin':newPin();break
 case 'recover':showOtp(true);break
 case 'change':unlock(true);break
 case 'unlock':unlock(false);break
 case 'logout':demo.active=false;save();start();break
 }
})
if(location.hash==='#cai-dat'&&demo.active)settings()
else start()
