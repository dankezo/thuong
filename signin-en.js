// This is a sandbox. Never read notebook data, contact a provider or accept real credentials.
const root=document.querySelector('#steps')
const storageKey='thuong-login-lab-v1'
const providers={google:'Google',facebook:'Facebook',github:'GitHub'}
const identity='minh@example.com'
const svg=n=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>'
const button=(a,label,cls='link')=>'<button type="button" data-test="'+a+'" class="'+cls+'">'+label+'</button>'
const logo=p=>'<img src="signin-'+p+'.svg" alt="">'
const sample='<div class="sample"><img alt="" src="boy3.webp"><div><b>Minh · Demo account</b><small>'+identity+'</small></div></div>'
const action=(a,t)=>button(a,t,'primary')
const back=a=>button(a,svg('chevron-left')+' Back','back')
const guest='<a class="guest" href="./">Continue as guest</a>'
const home='<a class="primary" href="./">Open local notebook</a>'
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
 view('Welcome to Thương','Choose how to open your shared story.',
 '<div class="mailField">'+svg('mail')+'<span>'+identity+'</span><small>Sample email</small></div>'+
 action('otp','Get a demo code')+
 (demo.pin?button('unlock','Use your demo PIN'):'')+
 '<div class="or">or continue with</div>'+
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
 view(reset?'Reset demo PIN':'Check the demo inbox','One-time code for '+identity+'. No real email was sent.',
 '<div class="mailPreview">'+svg('mail')+'<div><small>Demo inbox</small><b id="testCode">'+otp+'</b></div>'+button('fill','Fill code')+'</div>'+
 sixForm('6-digit verification code','Confirm')+
 '<div class="inline"><small id="countdown"></small>'+button(reset?'recover':'otp','New code')+'</div>',reset?'unlock':'start')
 const tick=()=>{
 const n=Math.max(0,Math.ceil((expires-Date.now())/1000))
 document.querySelector('#countdown').textContent=n?'In '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'Code expired'
 if(!n){otp=null;clearInterval(timer);document.querySelector('#testCode').textContent='------';root.querySelector('[data-test="fill"]').disabled=true}
 }
 tick();timer=setInterval(tick,500)
 form(code=>{
 if(!otp||Date.now()>=expires)return error('Code expired. Please generate another one.')
 if(code!==otp){failures++;if(failures>=5){expires=0;tick();return error('Generate a new code.')}return error('Incorrect code. Check the demo inbox.')}
 otp=null;demo.active=true;save();reset?newPin():success('Email')
 })
}
function provider(p,link){
 if(!Object.hasOwn(providers,p))return
 const name=providers[p]
 view((link?'Link to ':'Continue with ')+name,'Simulated account selection. No details needed '+name+'.',sample+
 '<p class="testNote">Only the demo account in this tab changes. No data is sent to '+name+'.</p>'+
 action((link?'attach:':'signin:')+p,logo(p)+(link?'Try linking':'Use demo account')),link?'settings':'start')
}
function success(method){
 demo.active=true;save()
 view('Hi Minh!','Demo sign-in via '+method+'.',sample+
 '<p class="hint">Your local notebook is unchanged. This demo has no server sync.</p>'+
 home+button('settings',svg('settings')+' Demo sign-in settings','soft')+button('logout','Start over'))
}
function settings(){
 if(!demo.active)return start()
 view('Sign-in settings','Manage how you open the demo account in this tab.',sample+
 '<div class="row">'+svg('key-round')+'<span>Demo PIN</span>'+button(demo.pin?'change':'newPin',demo.pin?'Change PIN':'Create PIN')+'</div>'+
 Object.entries(providers).map(([p,label])=>'<div class="row">'+logo(p)+'<span>'+label+'</span>'+(demo.linked.includes(p)?button('unlink:'+p,'Unlink'):button('link:'+p,'Link'))+'</div>').join('')+
 '<p class="testNote">Changing your PIN or unlinking will not erase your notebook. The demo email remains available.</p>'+home+button('logout','Sign out of demo'))
}
function newPin(){
 if(!demo.active)return start()
 view('Set a demo PIN','Try 6 fictional digits. Never use your personal or bank PIN.',sixForm('New demo PIN','Continue')+'<p class="testNote">This PIN works only in the demo. It does not lock your real notebook.</p>','settings')
 form(code=>{pending=code;confirmPin()})
}
async function digest(code,salt){
 const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+'|'+code))
 return Array.from(new Uint8Array(b)).join('-')
}
function confirmPin(){
 view('Repeat your PIN','Confirm before saving. Cancelling keeps the old PIN.',sixForm('Confirm new PIN','Save PIN'),'newPin')
 form(async code=>{
 if(code!==pending)return error('The PINs did not match. Try again.')
 const salt=crypto.randomUUID(),hash=await digest(code,salt)
 demo.pin={salt,hash};pending=null;save()
 view('Demo PIN saved','You can now try your new PIN. Your notebook is unchanged.',action('logout','Sign in again')+button('settings','Back to settings'))
 })
}
function unlock(change){
 if(!demo.pin)return start()
 view(change?'Change PIN':'Open demo account','Enter only the demo PIN you created in this tab.',sixForm(change?'Current demo PIN':'Demo PIN',change?'Continue':'Try unlocking')+button('recover','Forgot demo PIN?'),change?'settings':'start')
 form(async code=>{
 if(await digest(code,demo.pin.salt)!==demo.pin.hash)return error('Incorrect PIN. Reset it through the demo inbox.')
 change?newPin():success('PIN')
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
