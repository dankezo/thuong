// The notebook and local-only photos have separate storage.
function getPic(which){
 try{
 const entry=JSON.parse(localStorage.getItem(KEY+'-pic-'+which))
 if(entry?.style===look(which)&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(entry.src))return entry.src
 }catch{}
 return look(which)+'.webp'
}
function portrait(which){
 const src=getPic(which)
 return '<img alt="" class="'+(src.startsWith('data:')?'personalPic':'chibiPic')+'" src="'+src+'">'
}
function sandboxUser(){
 try{return JSON.parse(sessionStorage.getItem('thuong-login-lab-v1'))||{}}catch{return {}}
}
function exitNotebook(){
 const active=sandboxUser().active
 const title=active?tr('Đăng xuất','Sign out'):tr('Thoát','Exit')
 const message=tr('Sổ tay vẫn ở trên máy và có thể mở lại mà không cần mã.','Your notebook stays on this device and can be reopened without a PIN.')+(typeof sync!=='undefined'?tr(' Thao tác này không đăng xuất ChatGPT.',' This does not sign you out of ChatGPT.'):'')
 confirmAction(title+'?',message,()=>{
 const user=sandboxUser()
 if(user.active){user.active=false;sessionStorage.setItem('thuong-login-lab-v1',JSON.stringify(user))}
 location.replace('dang-nhap.html')
 },title)
}
function settingsMenu(group=''){
 const cloudEnabled=typeof sync!=='undefined',active=sandboxUser().active
 const groups={
 people:['heart',tr('Hồ sơ','Profile'),tr('Tên, ảnh đại diện và ngày kỷ niệm','Names, avatars and anniversary'),[
 ['profile','heart',tr('Tên và ngày kỷ niệm','Our profiles'),h(db.me)+' &amp; '+h(db.her)],
 ['portraits','user-round',tr('Đổi avatar','Change avatar'),tr('Ảnh riêng hoặc chibi','Photos or chibi characters')],
 ['persona','book-heart',tr('Info của nàng','Her info'),tr('Sinh nhật, số đo và nhân vật 3D','Birthday, measurements and 3D characters')],
 ['welcomeAgain','circle-help',tr('Thiết lập lại tên và ngày','Edit welcome details')]]],
 style:['palette',tr('Giao diện & ngôn ngữ','Appearance & language'),tr('Màu sắc, hình nền và ảnh bìa','Colours, wallpaper and cover'),[
 ['theme','palette',tr('Màu sắc & hình nền','Colours & background')],
 ['cover','image',tr('Ảnh bìa đếm ngày','Day counter cover')],
 ['language','languages','Language · Ngôn ngữ',tr('Đổi sang English','Switch to Tiếng Việt')]]],
 alerts:['bell-ring',tr('Lịch & lời nhắc','Calendar & reminders'),tr('Thông báo và chu kỳ','Notifications and cycle'),[
 ['remind','bell-ring',tr('Nhắc lịch','Reminders'),tr('Giờ nhắc và thông báo trình duyệt','Time and browser alerts')],
 ['calendarFile','calendar-days',tr('Thêm vào lịch điện thoại','Add to phone calendar'),tr('Nhắc khi đóng web · Tệp .ics','Alerts when closed · .ics file')],
 ['edit:cycle','droplet',tr('Theo dõi chu kỳ','Cycle tracking'),db.cycle?tr('Đang bật','On'):tr('Đang tắt','Off')]]],
 data:['lock',tr('Tài khoản & dữ liệu','Account & data'),cloudEnabled?syncStatus():tr('Đăng nhập thử và sao lưu','Sign-in demo and backups'),[
 ['loginLab','key-round',tr('Đăng nhập thử','Sign-in demo'),tr('Mã PIN và tài khoản liên kết','PIN and linked accounts')],
 cloudEnabled?['cloud','globe',tr('Tài khoản & đồng bộ','Account & sync'),syncStatus()]:['privacy','lock',tr('Dữ liệu & quyền riêng tư','Data & privacy'),tr('Chỉ lưu trên trình duyệt này','Stored only in this browser')],
 ['export','download',tr('Sao lưu dữ liệu','Back up notebook'),tr('Tệp JSON chưa mã hóa, không gồm ảnh và giao diện','Unencrypted JSON, excluding photos and theme')],
 ['import','upload',tr('Khôi phục dữ liệu','Restore notebook'),tr('Nhập từ bản sao lưu','Import a backup')],
 ...(db.items.some(x=>x.sample)?[['clear','trash-2',tr('Xóa dữ liệu mẫu','Remove samples'),tr('Giữ ngày lễ và các mục bạn đã lưu','Keep holidays and saved entries')]]:[])]],
 help:['message-circle',tr('Hướng dẫn & hỗ trợ','Help & support'),tr('Video hướng dẫn, góp ý và liên hệ','Video tour and feedback'),[
 ['videoGuide','circle-play',tr('Video hướng dẫn','Video tour'),tr('20 giây','20 seconds')],
 ['feedback','message-circle',tr('Góp ý cho Danny','Feedback for Danny'),tr('Liên hệ nhà phát triển','Developer contact')],
 ...(!cloudEnabled?[['legal','circle-help',tr('Điều khoản & liên hệ','Terms & contact')]]:[])]]
 }
 const selected=groups[group]
 if(selected){
 show(selected[1],options(selected[3]),'menuSheet')
 sheet.dataset.menu=group
 backToMenu('')
 return
 }
 const top='<div class="identity">'+btn('portraits',portrait('boy')+'<span>'+icon('pencil',13)+'</span>','myPhoto',tr('Thay ảnh đại diện','Edit profile picture'))+'<div><b>'+h(db.me)+'</b><small>'+(active?tr('Đang đăng nhập thử','Signed in to demo'):cloudEnabled?syncStatus():tr('Chưa đăng nhập','Guest'))+'</small></div>'+btn('portraits',tr('Đổi avatar','Edit avatar'),'soft')+'</div>'
 const menu=Object.entries(groups).map(([k,[i,t,sub]])=>btn('section:'+k,'<span class="menuIcon">'+icon(i,21)+'</span><span class="info"><b>'+t+'</b><small>'+sub+'</small></span>'+icon('chevron-right',18),'menuRow')).join('')
 show(tr('Cài đặt','Settings'),top+menu+btn('signOut',icon('log-out',18)+(active?tr('Đăng xuất','Sign out'):tr('Thoát','Exit')),'exitBook'),'menuSheet')
 sheet.dataset.menu='main'
}
function backToMenu(group){
 const head=$('#sheet .sheetHead')
 if(!head||head.querySelector('.backMenu'))return
 head.insertAdjacentHTML('afterbegin',ico('section:'+group,'chevron-left',tr('Quay lại','Back'),'backMenu'))
}
function chooseAvatars(){
 const draft={}
 for(const sex of ['boy','girl']){
 const src=getPic(sex)
 draft[sex]={style:look(sex),src:src.startsWith('data:')?src:''}
 }
 show(tr('Đổi avatar','Change avatar'),'<div class="portraitEditor"><div class="whoTabs"></div><div id="facePreview"></div><div class="faceList"></div><input hidden id="picInput" type="file" accept="image/*"><div class="picActions">'+btn('ownPic',icon('image',18)+tr('Chọn ảnh riêng','Use photo'),'soft')+btn('noPic',tr('Dùng chibi','Use chibi'),'soft')+'</div><small>'+tr('Ảnh riêng được cắt vuông ở giữa và chỉ lưu trong trình duyệt này.','Photos are centre-cropped to a square and stay in this browser.')+'</small><div class="buttons">'+btn('close',tr('Hủy','Cancel'),'soft')+btn('savePics',tr('Lưu avatar','Save avatars'),'primary')+'</div></div>','portraitSheet')
 const editor=$('.portraitEditor'),input=$('#picInput'),save=editor.querySelector('[data-a=savePics]')
 let sex='boy'
 function draw(){
 const d=draft[sex]
 $('.whoTabs').innerHTML=['boy','girl'].map(k=>btn('personPick:'+k,h(k==='boy'?db.me:db.her),sex===k?'on':'')).join('')
 $('#facePreview').innerHTML='<img alt="" src="'+(d.src||d.style+'.webp')+'">'
 $('.faceList').innerHTML=outfits.map((t,i)=>'<button type="button" data-a="stylePick:'+(i+1)+'" aria-label="'+h(t)+'" aria-pressed="'+(!d.src&&d.style===sex+(i+1))+'"><img alt="" src="'+sex+(i+1)+'.webp"></button>').join('')
 editor.querySelector('[data-a=noPic]').hidden=!d.src
 }
 draw()
 input.onchange=async()=>{
 const file=input.files[0],d=draft[sex];if(!file)return
 save.disabled=true
 try{
 const img=await createImageBitmap(file),c=document.createElement('canvas'),size=Math.min(img.width,img.height)
 c.width=c.height=384
 c.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,384,384)
 img.close()
 d.src=c.toDataURL('image/jpeg',.87);if(editor.isConnected)draw()
 }catch{toast(tr('Không thể đọc ảnh','Cannot open this image'))}
 finally{save.disabled=false}
 }
 editor.onclick=e=>{
 const [a,id]=(e.target.closest('[data-a]')?.dataset.a||'').split(':')
 if(a==='personPick')sex=id
 else if(a==='stylePick'){draft[sex].src='';draft[sex].style=sex+id}
 else if(a==='noPic')draft[sex].src=''
 else if(a==='ownPic'){input.value='';input.click();return}
 else if(a==='savePics'){
 if(save.disabled)return
 const before=['boy','girl'].map(k=>[KEY+'-pic-'+k,localStorage.getItem(KEY+'-pic-'+k)])
 const persona={...db.persona,boy:draft.boy.style.slice(-1),girl:draft.girl.style.slice(-1)}
 try{
 for(let k of ['boy','girl']){
 if(draft[k].src)localStorage.setItem(KEY+'-pic-'+k,JSON.stringify(draft[k]))
 else localStorage.removeItem(KEY+'-pic-'+k)
 }
 localStorage.setItem(KEY,JSON.stringify({...db,persona}))
 }catch{
 for(const [key] of before)localStorage.removeItem(key)
 for(const [key,old] of before)if(old)localStorage.setItem(key,old)
 toast(tr('Thiếu bộ nhớ. Ảnh cũ vẫn được giữ.','Storage full. Previous images kept.'));return
 }
 db.persona=persona;commit();return
 }else return
 draw()
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 const [a,k]=el.dataset.a.split(':')
 const menu=sheet.open&&sheet.contains(el)&&sheet.dataset.menu
 if(a==='section')return settingsMenu(k)
 if(a==='portraits')chooseAvatars()
 if(a==='signOut')exitNotebook()
 if(a==='welcomeAgain')return welcomeTour(true)
 if(menu&&a!=='close'&&a!=='signOut')setTimeout(()=>{
 if(sheet.open&&!sheet.dataset.menu)backToMenu(menu==='main'?'':menu)
 })
},true)


