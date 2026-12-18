const welcomeKey=KEY+'-welcome',bannerKey=KEY+'-notice'
function startBanner(){
 const bar=$('.demoInfo');if(!bar)return
 const end=Number(sessionStorage.getItem(bannerKey)??Date.now()+300000)
 function dismiss(){
 sessionStorage.setItem(bannerKey,'0')
 bar.remove()
 }
 if(end<=Date.now())return dismiss()
 sessionStorage.setItem(bannerKey,String(end))
 bar.innerHTML='<span>'+tr('Miễn phí · Lưu trên máy','Free · Local only')+'</span><a href="dang-nhap.html">'+tr('Thử đăng nhập','Try sign-in')+'</a>'+btn('feedback',tr('Góp ý','Feedback'))+btn('dismissBanner',icon('x',16),'dismiss',tr('Ẩn thông báo','Dismiss notice'))
 bar.querySelector('.dismiss').onclick=dismiss
 setTimeout(dismiss,end-Date.now())
}
function welcomeTour(replay=false){
 const prior=!!localStorage.getItem(welcomeKey)
 const brandNew=!hadNotebook&&!prior&&db.me==='Minh'&&db.her==='An'&&db.items.some(x=>x.sample)&&!db.quick&&!db.persona&&!db.cycle&&!db.items.some(x=>!x.sample&&x.kind!=='holiday')
 const draft=brandNew?{me:'',her:'',start:'',ann:true}:{me:db.me,her:db.her,start:db.start,ann:db.ann}
 let step=0
 function closeIntro(finished=false){
 localStorage.setItem(welcomeKey,'1')
 if(finished===true){sheet.removeAttribute('aria-labelledby');return videoGuide(true)}
 sheet.close()
 if(!replay)celebrate()
 }
 function draw(){
 const badge='<div class="tourArt"><div class="glints"><i></i><i></i><i></i><i></i><b>♥</b><b>♥</b></div><span><img src="logo.png" alt="">Thương</span>'+btn('langWelcome',english?'Tiếng Việt':'English')+'</div>'
 const progress='<div class="stepDots" aria-label="'+(step+1)+' / 2"><i class="'+(!step?'here':'')+'"></i><i class="'+(step?'here':'')+'"></i></div>'
 const first='<h2 id="tourTitle">'+tr('Chào mừng đến với Thương','Hi, I’m Thương!')+'</h2><p>'+tr('Đặt tên hiển thị cho bạn và người yêu.','Let’s remember the little things that matter to you both.')+'</p>'+
 field(tr('Bạn tên gì?','What’s your name?'),'me',draft.me,'text','required maxlength="28" autocomplete="off" placeholder="'+tr('Tên hoặc biệt danh của bạn','Your name or nickname')+'"')+
 field(tr('Bạn gọi người yêu là gì?','What do you call your partner?'),'her',draft.her,'text','required maxlength="28" autocomplete="off" placeholder="'+tr('Tên thân mật của nàng','Her name or nickname')+'"')
 const second='<h2 id="tourTitle">'+h(draft.me)+' &amp; '+h(draft.her)+'</h2><p>'+tr('Chọn ngày bắt đầu để xem số ngày bên nhau.','We’ll count the days from this date.')+'</p>'+
 field(tr('Hai bạn bắt đầu yêu từ ngày nào?','When did you get together?'),'start',draft.start,'date','required min="1900-01-01" max="'+today+'"')+
 check('ann',tr('Thêm kỷ niệm hằng năm vào lịch','Add our anniversary to the calendar'),draft.ann)+
 '<div class="tourTip">'+icon('notebook-pen')+'<span>'+tr('Bạn có thể đổi tên và ngày này trong Cài đặt → Hồ sơ.','Change these details anytime in Settings → Profile.')+'</span></div>'
 const actions='<div class="tourActions">'+(step?btn('tourBack',icon('chevron-left',18)+tr('Quay lại','Back'),'soft'):'')+'<button class="primary" type="submit">'+(step?tr('Xem hướng dẫn','Watch guide'):tr('Tiếp tục','Continue'))+icon('chevron-right',18)+'</button></div>'
 show('Thương',badge+'<form class="tourForm">'+progress+(step?second:first)+actions+(!step&&brandNew?btn('import',icon('upload',16)+tr(' Khôi phục từ bản sao lưu',' Restore a backup'),'link'):'')+btn('tourSkip',brandNew?tr('Xem bản mẫu','Explore the demo'):tr('Bỏ qua','Skip'),'link')+'</form>','tour')
 const f=$('.tourForm')
 sheet.setAttribute('aria-labelledby','tourTitle');$('#tourTitle').tabIndex=-1;$('#tourTitle').focus({preventScroll:true})
 f.onsubmit=e=>{
 e.preventDefault()
 if(!step){
 for(const key of ['me','her']){
 const el=f.elements[key]
 if(!el.value.trim()){el.value='';el.reportValidity();return}
 draft[key]=el.value.trim()
 }
 step=1;draw();return
 }
 draft.start=f.elements.start.value;draft.ann=f.elements.ann.checked
 const next={...db,...draft}
 if(brandNew)next.items=db.items.filter(e=>!e.sample)
 try{localStorage.setItem(KEY,JSON.stringify(next))}catch{return toast(tr('Không đủ chỗ lưu trên máy','Storage full'))}
 db=next;markDirty();syncExtension();syncEmail();render();closeIntro(true)
 }
 f.querySelector('[data-a=tourSkip]').onclick=closeIntro
 if(step)f.querySelector('[data-a=tourBack]').onclick=()=>{
 draft.start=f.elements.start.value;draft.ann=f.elements.ann.checked
 step=0;draw()
 }
 $('.tourArt button').onclick=()=>{
 if(replay){const u=new URL(location.href);u.searchParams.set('welcome','1');history.replaceState(null,'',u)}
 switchLang()
 }
 }
 sheet.addEventListener('close',()=>sheet.removeAttribute('aria-labelledby'),{once:true})
 draw()
}
function startExperience(){
 startBanner()
 if(location.hash==='#tour')return videoGuide()
 const url=new URL(location.href),again=url.searchParams.get('welcome')==='1'
 if(again){url.searchParams.delete('welcome');history.replaceState(null,'',url)}
 if(['#feedback','#camera'].includes(location.hash))return
 if(again||!localStorage.getItem(welcomeKey))welcomeTour(again)
 else celebrate()
}

