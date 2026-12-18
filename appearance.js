const prefKey=KEY+'-appearance'
const tones=[
 ['#1674f5','#132f58','#e6f3ff','Biển','Ocean'],
 ['#087f76','#113f42','#d9f8ef','Ngọc','Mint'],
 ['#7853d5','#342950','#f2ebff','Tím','Lilac'],
 ['#bd407a','#50233a','#ffeaf3','Hồng','Rose'],
 ['#bd541b','#512e1a','#fff0dd','Nắng','Sun']]
function readPrefs(){try{return JSON.parse(sessionStorage.getItem(prefKey)||localStorage.getItem(prefKey))||{}}catch{return {}}}
function applyPrefs(o){
 const root=document.documentElement,s=root.style,[blue,ink,wash]=tones[o.tone]||tones[0]
 if(o.tone||o.bg)root.dataset.skin=String(o.tone||0)
 else delete root.dataset.skin
 for(let [k,v] of Object.entries({blue,navy:ink,wash,border:'color-mix(in srgb,'+blue+' 13%,white)',muted:'color-mix(in srgb,'+ink+' 68%,white)'}))s.setProperty('--'+k,v)
 const wall=['','linear-gradient(140deg,'+wash+' 5%,white 54%,'+wash+')','radial-gradient(circle at 20% 18%,#fff9 0 9%,transparent 9.4%),radial-gradient(circle at 90% 40%,#fff9 0 16%,transparent 16.3%),linear-gradient(120deg,'+wash+',#fef9ff)', 'linear-gradient('+wash+','+wash+')']
 if(o.bg===4&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(o.img))s.setProperty('--wall','linear-gradient(#fffc,#fffa),url("'+o.img+'")')
 else s.setProperty('--wall',wall[o.bg]||'')
}
applyPrefs(readPrefs())
function preferences(){
 let draft={tone:0,bg:0,...readPrefs()},temp=!!sessionStorage.getItem(prefKey)||!localStorage.getItem(prefKey)
 let choose=(a,i,t,on)=>'<button type="button" data-pref="'+a+'" data-id="'+i+'" aria-pressed="'+on+'">'+t+'</button>'
 show(tr('Giao diện','Appearance'),'<div class="prefs"><div class="wallSample"><span>💙 '+tr('Hai đứa mình','The two of us')+'</span></div><div><h3>'+tr('Tông màu','Colour')+'</h3><div class="swatches">'+tones.map(([v,,,vi,en],i)=>choose('tone',i,'<i style="background:'+v+'"></i>'+tr(vi,en),draft.tone===i)).join('')+'</div></div><div><h3>'+tr('Hình nền','Background')+'</h3><div class="choicesBg">'+[tr('Mặc định','Default'),tr('Chuyển sắc','Gradient'),tr('Bong bóng','Bubbles'),tr('Đơn sắc','Solid'),tr('Ảnh riêng','Photo')].map((v,i)=>choose('bg',i,v,draft.bg===i)).join('')+'</div><input hidden type="file" accept="image/*" id="wallFile"></div><div class="choicesBg">'+choose('temp',1,tr('Chỉ phiên này','This tab'),temp)+choose('temp',0,tr('Lưu trên máy','Remember on device'),!temp)+'</div><small>'+tr('Ảnh nền chỉ lưu trong trình duyệt. Phiên kết thúc khi đóng thẻ.','Backgrounds stay in this browser. A session ends when the tab closes.')+'</small><div class="buttons">'+btn('clearLook',tr('Đặt lại','Reset'),'soft')+btn('saveLook',tr('Áp dụng','Apply'),'primary')+'</div></div>')
 const body=$('.prefs'),file=$('#wallFile')
 function update(){
 for(let b of body.querySelectorAll('[data-pref]'))b.setAttribute('aria-pressed',Number(b.dataset.id)===(b.dataset.pref==='temp'?+temp:draft[b.dataset.pref]))
 applyPrefs(draft)
 }
 sheet.addEventListener('close',()=>applyPrefs(readPrefs()),{once:true})
 file.onchange=async()=>{
 try{
 let f=file.files[0];if(!f)return
 const img=await createImageBitmap(f),c=document.createElement('canvas'),s=Math.min(1,1280/Math.max(img.width,img.height))
 c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
 if(!sheet.open||!body.isConnected)return
 draft.img=c.toDataURL('image/jpeg',.78);draft.bg=4;update()
 }catch{toast(tr('Không đọc được ảnh','Cannot read photo'))}
 }
 body.onclick=e=>{
 let b=e.target.closest('button');if(!b)return
 const {pref,id,a}=b.dataset
 if(a==='saveLook'||a==='clearLook'){
 try{
 if(a==='clearLook'){localStorage.removeItem(prefKey);sessionStorage.removeItem(prefKey)}
 else{
 if(draft.bg!==4)delete draft.img
 ;(temp?sessionStorage:localStorage).setItem(prefKey,JSON.stringify(draft))
 if(!temp)sessionStorage.removeItem(prefKey)
 }
 applyPrefs(readPrefs());sheet.close()
 }catch{toast(tr('Thiếu chỗ lưu. Hãy chọn ảnh nhỏ hơn.','Storage full. Try a smaller photo.'))}
 return
 }
 if(pref==='bg'&&id==='4'){file.value='';file.click();return}
 if(pref==='temp')temp=!!+id
 else draft[pref]=+id
 update()
 }
}
function feedback(){
 show(tr('Góp ý cho Danny','Feedback for Danny'),'<div class="prefs"><label>'+tr('Bạn muốn Thương tốt hơn ở điểm nào?','How could we improve Thương?')+'<textarea id="opinion" rows="5" maxlength="1200" placeholder="'+tr('Chia sẻ ý tưởng hoặc báo lỗi…','Share an idea or report a bug…')+'"></textarea></label><small>'+tr('Không ghi thông tin riêng tư. Bạn xem lại và gửi trong ứng dụng email.','Leave out private details. Review and send in your email app.')+'</small><a class="primary" id="mailDanny" href="mailto:dannyphan190@gmail.com">'+tr('Soạn email góp ý','Compose feedback email')+'</a><div><b>'+tr('Liên hệ nhà phát triển','Developer contact')+'</b><p><a href="https://dannyphan.me" target="_blank" rel="noopener noreferrer">dannyphan.me</a> · <a href="tel:0965750902">0965750902</a></p><a href="mailto:dannyphan190@gmail.com">dannyphan190@gmail.com</a></div></div>')
 $('#opinion').oninput=e=>$('#mailDanny').href='mailto:dannyphan190@gmail.com?subject='+encodeURIComponent(tr('Góp ý cho Thương','Thương feedback'))+'&body='+encodeURIComponent(e.target.value)
}
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-a]')?.dataset.a
 if(a==='theme')preferences()
 if(a==='feedback')feedback()
 if(a==='language')switchLang()
})
if(location.hash==='#feedback')feedback()
if(location.hash==='#camera')camera()


if(!['#feedback','#camera'].includes(location.hash))celebrate()
