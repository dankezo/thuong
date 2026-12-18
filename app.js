const $=s=>document.querySelector(s), sheet=$('#sheet'), confirmBox=$('#ask'), account=document.querySelector('meta[name=account]').content, KEY='thuong-v2-'+account

let db=JSON.parse(localStorage.getItem(KEY)||'null')||fresh()
localStorage.setItem(KEY,JSON.stringify(db))
const tabs={home:['house','Tổng quan'],calendar:['calendar-heart','Lịch'],notes:['notebook-pen','Ghi chú'],book:['book-heart','Sổ tay'],board:['globe','Bảng tin']}
const categories={like:'Sở thích',hate:'Sở ghét',place:'Ăn chơi',gift:'Quà tặng'}
const types={note:'Ghi chú',...categories,person:'Danh bạ',event:'Sự kiện'}
const kinds={date:['heart','Hẹn hò','pink'],cake:['cake','Sinh nhật','purple'],holiday:['party-popper','Ngày lễ','orange'],love:['calendar-heart','Kỷ niệm','blue'],other:['calendar-days','Khác','mint'],cycle:['droplet','Chu kỳ','pink']}
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon=(name,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]||''}</svg>`
const img=(name,cls='')=>`<img class="${cls}" src="${name}.png" alt="">`
const btn=(a,body,cls='',label='')=>`<button type="button" class="${cls}" data-a="${h(a)}" ${label?'aria-label="'+h(label)+'" title="'+h(label)+'"':''}>${body}</button>`
const ico=(a,i,label,cls='')=>btn(a,icon(i),'round '+cls,label)
const link=(a,t)=>btn(a,t,'link')
const count=t=>db.items.filter(x=>x.type===t).length
const get=id=>db.items.find(x=>x.id===id)||allEvents(db).find(x=>x.id===id)
const empty=t=>`<div class="empty">${icon('inbox',30)}${h(t)}</div>`
let page='home',category='all',selected=today,month=today.slice(0,7),query='',calMode='month',back='',toastTimer
const notice=$('#toast')
function toast(t){(sheet.open?$('.sheetBody'):document.body).append(notice);$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>notice.classList.remove('show'),3100)}
const heading=(i,title,action='')=>`<div class="heading"><h2>${icon(i,23)}${title}</h2>${action}</div>`
function eventRow(e){
 const [i,t,color]=kinds[e.kind], l=e.left
 return btn('edit:'+e.id,`<span class="square ${color}">${icon(i,24)}</span><span class="info"><b>${h(e.title)}</b><small>${e.left===-1&&e.repeat==='year'?fmt(e.day).slice(0,5)+' hằng năm':e.left===-1&&e.repeat==='month'?'Ngày '+e.day.slice(-2)+' hằng tháng':fmt(e.day)} · ${t}</small></span>${l>=0?`<span class="badge ${color}">${l===0?'Hôm nay':l===1?'Ngày mai':'Còn '+l+' ngày'}</span>`:''}`,'event')
}
function categoryCards(){return Object.entries(categories).map(([k,v])=>btn('category:'+k,img(k)+`<span class="info"><b>${v}</b><small>${count(k)} mục</small></span>`,'tile '+k)).join('')}
function card(item){
 item=localizedEntry(item)
 if(item.type==="note")return noteCard(item)
 const {type,title,note,address,price,year,phone,relation,id,url}=item
 let meta=type==='person'?[relation,year,phone].filter(Boolean).join(' · '):address||price||''
 return `<article class="entry"><button class="entryMain" data-a="edit:${id}"><span class="entryhead"><span class="mini ${type}">${img(type)}</span><span class="info"><small>${types[type]}</small><b>${h(title)}</b></span>${icon('pencil',17)}</span>${meta?'<span class="meta">'+h(meta)+'</span>':''}${note?'<span class="note">'+h(note)+'</span>':''}</button>${external(item)}</article>`
}
function external(item){
 let {type,address,url,phone}=item
 let href=url|| (address?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address):'')
 return href&&/^https?:\/\//i.test(href)?`<a href="${h(href)}" target="_blank" rel="noreferrer">${icon('external-link',16)} ${url?('Xem liên kết'):'Google Maps'}</a>`:phone?`<a href="tel:${h(phone.replace(/[^0-9+]/g,''))}">${icon('phone',16)} Gọi điện</a>`:''
}
function home(up){
 const days=diff(today,db.start)
 return `<div class="topGrid"><section class="hero ${days>999?"big":""}">
 ${coverMarkup()}<div class="glints" aria-hidden="true"><i></i><i></i><i></i><i></i><b>♥</b><b>♥</b></div><div class="bubbles"><i></i><i></i><i></i></div>
 ${btn('profile',`<span class="faces"><img src="${look('boy')}.webp" alt=""><img src="${look('girl')}.webp" alt=""></span><span class="names">${h(db.me)} &amp; ${h(db.her)}</span>${icon('pencil',16)}`,'couple','Sửa hồ sơ hai đứa')}
 <div class="counter"><strong>${days}</strong> <span>ngày bên nhau</span></div>
 <div class="since">${icon('calendar-days',19)} Từ ngày ${fmt(db.start)}</div>
 </section>
 ${miniMonth()}</div>${dock()}<div class="duo">${quickPanel()}
 <section class="panel upcoming">${heading('calendar-heart','Sắp tới',link('nav:calendar','Xem lịch'))}
 <div class="events">${up.slice(0,40).map(eventRow).join('')||empty('Chưa có lịch hẹn sắp tới')}</div></section>
 <section class="panel book">${heading('book-heart','Sổ tay của nàng',link('nav:book','Xem tất cả'))}<div class="tiles">${categoryCards()}</div></section>
 </div>
 <section class="recent">${heading('history','Ghi chú gần đây',link('nav:notes','Xem tất cả'))}
 <div class="cards">${db.items.filter(e=>categories[e.type]||e.type==="note").slice(0,12).map(card).join('')||empty('Thêm điều bạn muốn nhớ về nàng')}</div></section>${ideas()}`
}
function calendar(){
 let start=month+'-01',d=dateObj(start)
 let first=add(start,-((d.getDay()+6)%7)),days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()
 const list=occurrences(db,first,add(first,41))
 let all=allEvents(db).sort((x,y)=>Number(!!y.sample)-Number(!!x.sample))
 return `<div class="bar"><div class="chips">${['Lịch tháng','Tất cả sự kiện'].map((x,i)=>btn('mode:'+i,x,((calMode==='month')===(!i))?'active':'')).join('')}</div>${btn('edit:cycle',icon('droplet',18)+(db.cycle?'Chu kỳ · '+db.cycle.interval+' ngày':'Thêm chu kỳ'),'soft')}</div>`+
 (calMode==='month'?`<div class="schedule"><section class="panel"><div class="heading"><h2>Tháng ${d.getMonth()+1}, ${d.getFullYear()}</h2><div class="buttons">${ico('month:-1','chevron-left','Tháng trước')}${link('today','Hôm nay')}${ico('month:1','chevron-right','Tháng sau')}</div></div>
 <div class="grid">${['T2','T3','T4','T5','T6','T7','CN'].map(t=>'<b>'+t+'</b>').join('')}
 ${Array.from({length:Math.ceil((diff(start,first)+days)/7)*7},(_,i)=>{let day=add(first,i);let matches=list.filter(x=>x.day===day)
 return calendarCell(day,matches,false,!day.startsWith(month))
 }).join('')}</div>${legend()}</section>
 <section class="panel">${heading('calendar-days',fmt(selected),ico('new:event','plus','Thêm lịch ngày này','soft'))}
 ${dayInfo(selected)}
 ${btn('dateNote',icon('notebook-pen')+' Ghi chú ngày này','soft wide')}<hr>${heading('calendar-clock','Tiếp theo')}${occurrences(db,add(selected,1),add(selected,366)).slice(0,4).map(eventRow).join('')}</section></div>`:
 `<section class="panel">${all.map(e=>eventRow({...e,day:e.date,left:-1})).join('')||empty('Chưa có sự kiện')}</section>`)
}
function matches(e,q){e=localizedEntry(e);return [e.title,e.note,e.address,e.phone,e.relation,e.year].some(v=>v&&String(v).toLowerCase().includes(q.trim().toLowerCase()))}
function result(){
 let items=db.items.filter(e=>(page==='people'?e.type==='person'&&(category==='all'||e.relation===category):categories[e.type]&&(category==='all'||e.type===category))&&matches(e,query))
 return items.map(card).join('')||empty(query?'Không tìm thấy kết quả':'Chưa có mục nào. Nhấn Thêm mới để ghi lại nhé!')
}
function finder(id,val=''){return `<label class="finder">${icon('search',19)}<input type="search" autocomplete="off" id="${id}" placeholder="Tìm kiếm…" value="${h(val)}"></label>`}
function book(){
 let cats=page==='people'?{'Gia đình':'Gia đình','Bạn bè':'Bạn bè','Người quen':'Người quen'}:categories
 return (page==='book'?dock():'')+`<div class="bar"><div class="chips">${Object.entries({all:'Tất cả',...cats}).map(([k,v])=>btn('category:'+k,v,category===k?'active':'')).join('')}</div>${finder('filter',query)}</div><div class="cards" id="results">${result()}</div>`
}
function render(){
 const up=occurrences(db,today,add(today,366)), weekday=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'][dateObj(today).getDay()]
 const nav=Object.entries(tabs).map(([k,[i,t]])=>btn('nav:'+k,icon(i)+t,page===k?'active':'')).join('')
 $('header').innerHTML=`<div class="wrap">${btn('nav:home',img('logo')+'Thương','brand')}<nav>${nav}</nav><div class="actions">${ico('camera','camera','Khung chụp ảnh','camHead')}${ico('search','search','Tìm kiếm')}${ico('alerts','bell','Thông báo',up.some(e=>e.left<=7)&&db.seen!==today?'dot':'')}${btn('settings','<img src="'+look('boy')+'.webp" alt="">','avatar','Cài đặt')}</div></div>`
 $('main').innerHTML=`<div class="intro"><div><h1>${page==='home'?'Chào '+h(db.me)+'! <span>👋</span>':(tabs[page]?.[1]||'Danh bạ')}</h1>${page==='home'?'<p>'+weekday+', '+ +today.slice(-2)+' tháng '+ +today.slice(5,7)+', '+today.slice(0,4)+'</p>':''}</div>${btn('add',icon('plus',22)+'Thêm mới','primary')}</div><div class="view">${page==='home'?home(up):page==='calendar'?calendar():page==='notes'?notesPage():page==='board'?boardPage():book()}</div>`
 updateCover()
}
function show(title,content,cls=''){
 window.releaseCamera?.();window.release3d?.()
 sheet.className=cls
 sheet.innerHTML=`<div class="sheetHead"><h2>${title}</h2>${ico('close','x','Đóng')}</div><div class="sheetBody">${content}</div>`
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
function confirmAction(title,desc,fn,yes='Xóa'){
 confirmBox.innerHTML=`<h2>${title}</h2><p>${desc}</p><div class="buttons">${btn('cancel','Hủy','soft')}<button id="yes" class="primary">${yes}</button></div>`
 $('#yes').onclick=()=>{confirmBox.close();fn()}
 confirmBox.showModal()
}
function options(rows){return rows.map(([a,i,t,sub])=>btn(a,(i.endsWith('.png')?img(i.split('.')[0]):icon(i,23))+`<span class="info"><b>${t}</b>${sub?'<small>'+sub+'</small>':''}</span>`,'option')).join('')}
function settings(){
 show('Cài đặt',options([['theme','palette',tr('Giao diện','Appearance'),tr('Màu sắc & hình nền','Colours & background')],['language','languages','Language · Ngôn ngữ',tr('English','Tiếng Việt')],['feedback','message-circle',tr('Góp ý cho Danny','Feedback for Danny'),tr('Liên hệ nhà phát triển','Developer contact')],['privacy','lock','Dữ liệu & quyền riêng tư','Chỉ lưu trên trình duyệt này'],['legal','circle-help','Điều khoản & liên hệ','Thông tin bản GitHub Pages'],['loginLab','key-round','Đăng nhập thử','Mã email, mã mở sổ và liên kết mẫu'],['persona','user-round','Info'],['profile','heart','Hồ sơ hai đứa',h(db.me)+' &amp; '+h(db.her)],['remind','bell-ring','Nhắc lịch','Trình duyệt, tiện ích và email'],['edit:cycle','droplet','Theo dõi chu kỳ',db.cycle?'Đang bật':'Đang tắt'],['export','download','Sao lưu dữ liệu','Tải bản sao JSON về máy'],['import','upload','Khôi phục dữ liệu','Nhập từ bản sao lưu'],...(db.items.some(e=>e.sample)?[['clear','trash-2','Xóa dữ liệu mẫu','Giữ ngày lễ và các mục bạn đã lưu']]:[])] )+`<p class="hint">Bản Pages không có tài khoản hay đồng bộ. Hãy sao lưu trước khi đổi máy hoặc xóa dữ liệu web. Tệp sao lưu chứa cả các ghi chú riêng tư.</p>`)
}
function chooser(){
 show('Thêm mới',`<div class="choices">${Object.entries(types).reverse().map(([k,v])=>btn('new:'+k,(k==='note'?icon('notebook-pen',32):k==='event'?icon('calendar-heart',34):img(k))+v,k)).join('')}</div>${btn('edit:cycle',icon('droplet')+' Theo dõi chu kỳ','soft wide')}`)
}
function searchAll(q){
 const events=allEvents(db).filter(x=>x.type!=="note"&&matches(x,q)).map(e=>eventRow({...e,day:e.date,left:-1})).join('')
 return db.items.filter(e=>e.type!=='event'&&matches(e,q)).map(card).join('')+events||empty('Không tìm thấy kết quả')
}
