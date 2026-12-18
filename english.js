const exampleLabels={"Tết Dương lịch":"New Year’s Day","Lễ Tình nhân":"Valentine’s Day","Quốc tế Phụ nữ":"International Women’s Day","Quốc tế Hạnh phúc":"International Day of Happiness","Quốc tế Lao động":"Labour Day","Quốc tế Thiếu nhi":"Children’s Day","Quốc tế Tình bạn":"Friendship Day","Ngày Phụ nữ Việt Nam":"Vietnamese Women’s Day","Quốc tế Nam giới":"International Men’s Day","Giáng sinh":"Christmas","Ít đá, 30% đường, thêm sữa yến mạch":"Less ice, 30% sugar, extra oat milk","Máy ảnh Instax Mini":"Instax Mini camera","Màu xanh pastel, nhớ mua thêm phim":"Pastel blue, remember extra film","2.100.000 đ":"2,100,000 VND","Thích pizza phô mai burrata, đặt bàn sát cửa sổ":"She loves burrata pizza. Book a window table","8 Thủ Khoa Huân, Quận 1, TP.HCM":"8 Thu Khoa Huan, District 1, HCMC","Hành lá":"Spring onions","Nhớ dặn quán khi gọi phở":"Ask the restaurant when ordering pho","Hoa tulip trắng":"White tulips","Thích bó nhỏ, gói giấy nâu":"Small bouquet in brown paper","Mèo mướp":"Tabby cats","Muốn đi cà phê mèo vào cuối tuần":"Visit a cat café this weekend","Mùi nước hoa nồng":"Strong perfume","Ưu tiên mùi trà xanh nhẹ":"Light green tea scents","Cà phê trứng":"Egg coffee","Thử vào hôm trời mưa":"Try it on a rainy day","Cà phê Giảng, Hà Nội":"Giang Café, Hanoi","Tai nghe không dây":"Wireless earbuds","Chọn loại nhỏ, có chống ồn":"Small, with noise cancellation","Cô Mai":"Aunt Mai","Thích trà sen":"Loves lotus tea","Bạn thân từ cấp ba":"Best friend since high school","Hẹn hò cuối tuần":"Weekend date","Đặt chỗ trước, đón em lúc 18:30":"Book ahead, pick her up at 18:30","Sinh nhật An":"An’s birthday","Đặt bánh kem dâu và chuẩn bị hoa":"Order strawberry cake and flowers","Kỷ niệm lần đầu gặp":"Anniversary of our first meeting","Cùng trở lại quán cà phê cũ":"Revisit the old café"}
const pad=n=>String(n).padStart(2,'0'), iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
let today=iso(new Date())
const dateObj=s=>new Date(s+'T12:00:00'), add=(s,n)=>{let d=dateObj(s); d.setDate(d.getDate()+n);return iso(d)}
const diff=(a,b)=>Math.round((dateObj(a)-dateObj(b))/86400000)
const fmt=s=>s.split('-').reverse().join('/'), uid=()=>crypto.randomUUID()
const holidays=[['01-01','New Year’s Day'],['02-14','Valentine’s Day'],['03-08','International Women’s Day'],['03-20','International Day of Happiness'],['05-01','Labour Day'],['06-01','Children’s Day'],['07-30','Friendship Day'],['10-20','Vietnamese Women’s Day'],['11-19','International Men’s Day'],['12-25','Christmas']]
function fresh(){
const start=add(today,-428)
let data={me:'Minh',her:'An',start,ann:true,cycle:null,notify:false,at:'08:00',items:[],seen:''}
function sample(type,title,note,other={}){
 data.items.push({id:uid(),type,title,note,sample:true,...other})
}
sample('like','Matcha latte','Less ice, 30% sugar, extra oat milk.')
sample('gift','Instax Mini camera','Pastel blue, remember extra film.',{price:'2,100,000 VND'})
sample('place','Pizza 4P’s','She loves burrata pizza. Book a window table.',{address:'8 Thu Khoa Huan, District 1, HCMC'})
sample('hate','Spring onions','Ask the restaurant when ordering pho.')
sample('like','White tulips','Small bouquet in brown paper.')
sample('like','Tabby cats','Visit a cat café this weekend.')
sample('hate','Strong perfume','Light green tea scents.')
sample('place','Egg coffee','Try it on a rainy day.',{address:'Giang Café, Hanoi'})
sample('gift','Wireless earbuds','Small, with noise cancellation.')
sample('person','Aunt Mai','Loves lotus tea.',{relation:'Gia đình',year:'1975'})
sample('person','Linh','Best friend since high school.',{relation:'Bạn bè',year:'2001'})
sample('event','Weekend date','Book ahead, pick her up at 18:30.',{date:add(today,2),repeat:'none',kind:'date',lead:1})
sample('event','An’s birthday','Order strawberry cake and flowers.',{date:add(today,5),repeat:'year',kind:'cake',lead:3})
sample('event','Anniversary of our first meeting','Revisit the old café.',{date:add(today,12),repeat:'year',kind:'love',lead:1})
data.items.push(...holidays.map(([md,title])=>({id:uid(),type:'event',kind:'holiday',title,date:today.slice(0,4)+'-'+md,repeat:'year',lead:1})))
return data
}
// Translate only bundled examples and default holidays for display.
function localizedEntry(item){
 if(!item.sample&&item.kind!=='holiday')return item
 let copy={...item}
 for(let key of ['title','note','price','address']){
 let term=item[key]
 if(!term)continue
 let hasPeriod=term.endsWith('.'),s=hasPeriod?term.slice(0,-1):term
 if(Object.hasOwn(exampleLabels,s))copy[key]=exampleLabels[s]+(hasPeriod?'.':'')
 }
 return copy
}
function allEvents(db){
 let list=db.items.filter(i=>i.type==='event'||i.type==='note'&&i.date)
 if(db.persona?.birth&&db.persona.birthday)list.push({id:'birth',type:'event',kind:'cake',date:db.persona.birth,title:'Birthday '+db.her,lead:3,repeat:'year'})
 if(db.ann)list.push({id:'ann',type:'event',title:db.annTitle||'Our anniversary',date:db.start,repeat:'year',kind:'love',lead:db.annLead??1,note:db.annNote})
 if(db.cycle)list.push({...db.cycle,id:'cycle',type:'event',kind:'cycle',repeat:'period',title:db.cycle.title||'Estimated period'})
 return list.map(localizedEntry)
}
function occurrences(db,from,to){
 let list=[]
 for(const e of allEvents(db)){
 const put=day=>{if(day>=from&&day<=to&&day>=e.date)list.push({...e,day,left:diff(day,today)})}
 if(e.repeat==='period'){
  for(const log of (e.logs||[{date:e.date}]))if(log.date>=from&&log.date<=to)list.push({...e,day:log.date,title:'Start of period',left:diff(log.date,today),lead:-1})
  for(let d=add(e.date,Math.max(1,Math.ceil(diff(from,e.date)/e.interval))*e.interval);d<=to;d=add(d,e.interval))put(d)
 }else if(['month','year'].includes(e.repeat)){
  for(let y=+from.slice(0,4);y<=+to.slice(0,4);y++)for(let m=1;m<=12;m++){
   if(e.repeat==='year'&&m!==+e.date.slice(5,7))continue
   put(iso(new Date(y,m-1,Math.min(+e.date.slice(-2),new Date(y,m,0).getDate()),12)))
  }
 }else put(e.date)
 }
 return list.sort((a,b)=>a.day.localeCompare(b.day))
}
function reminders(db){
return occurrences(db,today,add(today,400)).filter(e=>!e.sample&&e.lead>=0).map(e=>({key:e.id+e.day,day:add(e.day,-e.lead),text:e.kind==='cycle'?'You have a private reminder':e.title+' · '+fmt(e.day)})).filter(e=>e.day>=today&&diff(e.day,today)<=365).sort((a,b)=>a.day.localeCompare(b.day))
}

;
const $=s=>document.querySelector(s), sheet=$('#sheet'), confirmBox=$('#ask'), account=document.querySelector('meta[name=account]').content, KEY='thuong-v2-'+account

let db=JSON.parse(localStorage.getItem(KEY)||'null')||fresh()
localStorage.setItem(KEY,JSON.stringify(db))
const tabs={home:['house','Overview'],calendar:['calendar-heart','Calendar'],notes:['notebook-pen','Notes'],book:['book-heart','Notebook'],board:['globe','Feed']}
const categories={like:'Likes',hate:'Dislikes',place:'Outings',gift:'Gifts'}
const types={note:'Notes',...categories,person:'Contacts',event:'Event'}
const kinds={date:['heart','Date','pink'],cake:['cake','Birthday','purple'],holiday:['party-popper','Holiday','orange'],love:['calendar-heart','Anniversary','blue'],other:['calendar-days','Other','mint'],cycle:['droplet','Cycle','pink']}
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
 return btn('edit:'+e.id,`<span class="square ${color}">${icon(i,24)}</span><span class="info"><b>${h(e.title)}</b><small>${e.left===-1&&e.repeat==='year'?fmt(e.day).slice(0,5)+' yearly':e.left===-1&&e.repeat==='month'?'Day '+e.day.slice(-2)+' monthly':fmt(e.day)} · ${t}</small></span>${l>=0?`<span class="badge ${color}">${l===0?'Today':l===1?'Tomorrow':'In '+l+' days'}</span>`:''}`,'event')
}
function categoryCards(){return Object.entries(categories).map(([k,v])=>btn('category:'+k,img(k)+`<span class="info"><b>${v}</b><small>${count(k)} items</small></span>`,'tile '+k)).join('')}
function card(item){
 item=localizedEntry(item)
 if(item.type==="note")return noteCard(item)
 const {type,title,note,address,price,year,phone,relation,id,url}=item
 let meta=type==='person'?[({'Gia đình':'Family','Bạn bè':'Friends','Người quen':'Acquaintances'})[relation]||relation,year,phone].filter(Boolean).join(' · '):address||price||''
 return `<article class="entry"><button class="entryMain" data-a="edit:${id}"><span class="entryhead"><span class="mini ${type}">${img(type)}</span><span class="info"><small>${types[type]}</small><b>${h(title)}</b></span>${icon('pencil',17)}</span>${meta?'<span class="meta">'+h(meta)+'</span>':''}${note?'<span class="note">'+h(note)+'</span>':''}</button>${external(item)}</article>`
}
function external(item){
 let {type,address,url,phone}=item
 let href=url|| (address?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address):'')
 return href&&/^https?:\/\//i.test(href)?`<a href="${h(href)}" target="_blank" rel="noreferrer">${icon('external-link',16)} ${url?('Open link'):'Google Maps'}</a>`:phone?`<a href="tel:${h(phone.replace(/[^0-9+]/g,''))}">${icon('phone',16)} Call</a>`:''
}
function home(up){
 const days=diff(today,db.start)
 return `<div class="topGrid"><section class="hero ${days>999?"big":""}">
 ${coverMarkup()}<div class="glints" aria-hidden="true"><i></i><i></i><i></i><i></i><b>♥</b><b>♥</b></div><div class="bubbles"><i></i><i></i><i></i></div>
 ${btn('profile',`<span class="faces"><img src="${look('boy')}.webp" alt=""><img src="${look('girl')}.webp" alt=""></span><span class="names">${h(db.me)} &amp; ${h(db.her)}</span>${icon('pencil',16)}`,'couple','Edit your profiles')}
 <div class="counter"><strong>${days}</strong> <span>days together</span></div>
 <div class="since">${icon('calendar-days',19)} Since ${fmt(db.start)}</div>
 </section>
 ${miniMonth()}</div>${dock()}<div class="duo">${quickPanel()}
 <section class="panel upcoming">${heading('calendar-heart','Coming up',link('nav:calendar','View calendar'))}
 <div class="events">${up.slice(0,40).map(eventRow).join('')||empty('No upcoming events')}</div></section>
 <section class="panel book">${heading('book-heart','Her notebook',link('nav:book','View all'))}<div class="tiles">${categoryCards()}</div></section>
 </div>
 <section class="recent">${heading('history','Recent notes',link('nav:notes','View all'))}
 <div class="cards">${db.items.filter(e=>categories[e.type]||e.type==="note").slice(0,12).map(card).join('')||empty('Add something you want to remember about her')}</div></section>${ideas()}`
}
function calendar(){
 let start=month+'-01',d=dateObj(start)
 let first=add(start,-((d.getDay()+6)%7)),days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()
 const list=occurrences(db,first,add(first,41))
 let all=allEvents(db).sort((x,y)=>Number(!!y.sample)-Number(!!x.sample))
 return `<div class="bar"><div class="chips">${['Month','All events'].map((x,i)=>btn('mode:'+i,x,((calMode==='month')===(!i))?'active':'')).join('')}</div>${btn('edit:cycle',icon('droplet',18)+(db.cycle?'Cycle · '+db.cycle.interval+' days':'Add cycle'),'soft')}</div>`+
 (calMode==='month'?`<div class="schedule"><section class="panel"><div class="heading"><h2>${d.toLocaleString('en',{month:'long'})}, ${d.getFullYear()}</h2><div class="buttons">${ico('month:-1','chevron-left','Previous month')}${link('today','Today')}${ico('month:1','chevron-right','Next month')}</div></div>
 <div class="grid">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(t=>'<b>'+t+'</b>').join('')}
 ${Array.from({length:Math.ceil((diff(start,first)+days)/7)*7},(_,i)=>{let day=add(first,i);let matches=list.filter(x=>x.day===day)
 return calendarCell(day,matches,false,!day.startsWith(month))
 }).join('')}</div>${legend()}</section>
 <section class="panel">${heading('calendar-days',fmt(selected),ico('new:event','plus','Add event','soft'))}
 ${dayInfo(selected)}
 ${btn('dateNote',icon('notebook-pen')+' Add a note','soft wide')}<hr>${heading('calendar-clock','Up next')}${occurrences(db,add(selected,1),add(selected,366)).slice(0,4).map(eventRow).join('')}</section></div>`:
 `<section class="panel">${all.map(e=>eventRow({...e,day:e.date,left:-1})).join('')||empty('No events')}</section>`)
}
function matches(e,q){e=localizedEntry(e);return [e.title,e.note,e.address,e.phone,e.relation,e.year].some(v=>v&&String(v).toLowerCase().includes(q.trim().toLowerCase()))}
function result(){
 let items=db.items.filter(e=>(page==='people'?e.type==='person'&&(category==='all'||e.relation===category):categories[e.type]&&(category==='all'||e.type===category))&&matches(e,query))
 return items.map(card).join('')||empty(query?'No results found':'Nothing here yet. Tap Add new to start!')
}
function finder(id,val=''){return `<label class="finder">${icon('search',19)}<input type="search" autocomplete="off" id="${id}" placeholder="Search…" value="${h(val)}"></label>`}
function book(){
 let cats=page==='people'?{'Gia đình':'Family','Bạn bè':'Friends','Người quen':'Acquaintances'}:categories
 return (page==='book'?dock():'')+`<div class="bar"><div class="chips">${Object.entries({all:'All',...cats}).map(([k,v])=>btn('category:'+k,v,category===k?'active':'')).join('')}</div>${finder('filter',query)}</div><div class="cards" id="results">${result()}</div>`
}
function render(){
 const up=occurrences(db,today,add(today,366)), weekday=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][dateObj(today).getDay()]
 const nav=Object.entries(tabs).map(([k,[i,t]])=>btn('nav:'+k,icon(i)+t,page===k?'active':'')).join('')
 $('header').innerHTML=`<div class="wrap">${btn('nav:home',img('logo')+'Thương','brand')}<nav>${nav}</nav><div class="actions">${ico('camera','camera','Photo guides','camHead')}${ico('search','search','Search')}${ico('alerts','bell','Notifications',up.some(e=>e.left<=7)&&db.seen!==today?'dot':'')}${btn('settings','<img src="'+look('boy')+'.webp" alt="">','avatar','Settings')}</div></div>`
 $('main').innerHTML=`<div class="intro"><div><h1>${page==='home'?'Hi '+h(db.me)+'! <span>👋</span>':(tabs[page]?.[1]||'Contacts')}</h1>${page==='home'?'<p>'+dateObj(today).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})+'</p>':''}</div>${btn('add',icon('plus',22)+'Add new','primary')}</div><div class="view">${page==='home'?home(up):page==='calendar'?calendar():page==='notes'?notesPage():page==='board'?boardPage():book()}</div>`
 updateCover()
}
function show(title,content,cls=''){
 window.releaseCamera?.();window.release3d?.()
 sheet.className=cls
 sheet.innerHTML=`<div class="sheetHead"><h2>${title}</h2>${ico('close','x','Close')}</div><div class="sheetBody">${content}</div>`
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
function confirmAction(title,desc,fn,yes='Delete'){
 confirmBox.innerHTML=`<h2>${title}</h2><p>${desc}</p><div class="buttons">${btn('cancel','Cancel','soft')}<button id="yes" class="primary">${yes}</button></div>`
 $('#yes').onclick=()=>{confirmBox.close();fn()}
 confirmBox.showModal()
}
function options(rows){return rows.map(([a,i,t,sub])=>btn(a,(i.endsWith('.png')?img(i.split('.')[0]):icon(i,23))+`<span class="info"><b>${t}</b>${sub?'<small>'+sub+'</small>':''}</span>`,'option')).join('')}
function settings(){
 show('Settings',options([['theme','palette',tr('Giao diện','Appearance'),tr('Màu sắc & hình nền','Colours & background')],['language','languages','Language · Ngôn ngữ',tr('English','Tiếng Việt')],['feedback','message-circle',tr('Góp ý cho Danny','Feedback for Danny'),tr('Liên hệ nhà phát triển','Developer contact')],['privacy','lock','Data & privacy','Stored only in this browser'],['legal','circle-help','Terms & contact','About the GitHub Pages demo'],['loginLab','key-round','Try sign-in','Sample email code, PIN and account linking'],['persona','user-round','Info'],['profile','heart','Our profiles',h(db.me)+' &amp; '+h(db.her)],['remind','bell-ring','Reminders','Browser, extension and email'],['edit:cycle','droplet','Cycle tracking',db.cycle?'On':'Off'],['export','download','Back up notebook','Download a JSON copy'],['import','upload','Restore notebook','Import a backup'],...(db.items.some(e=>e.sample)?[['clear','trash-2','Clear samples','Keep holidays and saved entries']]:[])] )+`<p class="hint">This Pages demo has no sign-in or sync. Back up before switching devices or clearing site data. Backups contain private notes.</p>`)
}
function chooser(){
 show('Add new',`<div class="choices">${Object.entries(types).reverse().map(([k,v])=>btn('new:'+k,(k==='note'?icon('notebook-pen',32):k==='event'?icon('calendar-heart',34):img(k))+v,k)).join('')}</div>${btn('edit:cycle',icon('droplet')+' Cycle tracking','soft wide')}`)
}
function searchAll(q){
 const events=allEvents(db).filter(x=>x.type!=="note"&&matches(x,q)).map(e=>eventRow({...e,day:e.date,left:-1})).join('')
 return db.items.filter(e=>e.type!=='event'&&matches(e,q)).map(card).join('')+events||empty('No results found')
}

;
function field(label,key,v='',type='text',extra=''){
 return `<label>${label}<input name="${key}" type="${type}" value="${h(v)}" ${extra}></label>`
}
function select(label,key,values,v){
 return `<label>${label}<select name="${key}">${Object.entries(values).map(([k,t])=>`<option value="${h(k)}" ${String(v)===k?'selected':''}>${h(t)}</option>`).join('')}</select></label>`
}
const check=(key,title,on)=>`<label class="check"><input name="${key}" type="checkbox" ${on?'checked':''}>${title}</label>`
function form(title,body,save,remove){
 show(title,`<form>${body}<footer>${remove?ico('delete','trash-2','Delete entry','danger'):''}${btn('close','Cancel','soft')}<button class="primary">Save</button></footer></form>`)
 addressHelp()
 if(remove)$('[data-a="delete"]').onclick=()=>confirmAction('Delete this entry?','This cannot be undone.',remove)
 $('form').onsubmit=ev=>{
 ev.preventDefault()
 let o=Object.fromEntries(new FormData(ev.target))
 for(let k in o)o[k]=o[k].trim()
 if(['title','me','her'].some(k=>k in o&&!o[k]))return toast('Please enter both names')
 save(o)
 }
}
function commit(msg='Changes saved'){
 localStorage.setItem(KEY,JSON.stringify(db));sheet.close();render();syncExtension();markDirty();toast(msg);checkNow()
}
function profile(){
 form('Our profiles',`<div class="portraits"><img src="${look('boy')}.webp" alt="">${img('like')}<img src="${look('girl')}.webp" alt=""></div>`+btn('persona',icon('user-round')+' Profiles & avatars','soft')+
 field('Your name','me',db.me,'text','required maxlength="28"')+field('Partner’s name','her',db.her,'text','required maxlength="28"')+
 field('Together since','start',db.start,'date','required min="1900-01-01" max="'+today+'"')+check('ann','Add our anniversary every year',db.ann),
 o=>{Object.assign(db,o,{ann:!!o.ann});commit()})
}
function edit(type,id,fromDay){
 if(type==='note')return noteEditor(id)
 if(id==='cycle')return cyclePanel()
 const old=get(id)||{},cycle=id==='cycle',ann=id==='ann'
 let body='',title=(id?'Edit':'Add')+' '+(type==='person'?'contact':types[type].toLowerCase())
 if(cycle)title=db.cycle?'Edit cycle':'Add cycle'
 if(ann)title='Our anniversary'
 if(old.sample)body+='<p class="hint">Saving a sample turns it into a personal entry.</p>'
 const names={event:'Event name',like:'What does she like?',hate:'What does she dislike?',place:'Place or activity',gift:'Gift name',person:'Full name'}
 body+=field(names[type],'title',old.title||(cycle?'Estimated period':''),'text','required maxlength="100" autofocus')
 if(type==='event'){
 if(!cycle&&!ann)body+=select('Event type','kind',Object.fromEntries(Object.entries(kinds).filter(([k])=>k!=='cycle').map(([k,v])=>[k,v[1]])),old.kind||'date')
 body+=field(cycle?'Start of last period':ann?'Together since':'Day','date',old.date||fromDay||(page==='calendar'?selected:today),'date','required min="1900-01-01" max="'+(cycle||ann?today:'2200-12-31')+'"')
 if(cycle)body+=field('Cycle length (days)','interval',old.interval||28,'number','required min="1" max="365"')+'<p class="hint">Dates are estimates only. Only track with her consent. External reminders hide the event name.</p>'
 else if(!ann)body+=select('Repeat','repeat',{none:'Never',month:'Monthly',year:'Yearly'},old.repeat)
 body+=select('Remind me','lead',{'-1':'No reminder',0:'On the day',1:'1 day before',2:'2 days before',3:'3 days before',7:'1 week before'},old.lead??(selected===today?0:1))
 }
 if(type==='person')body+=select('Relationship','relation',{'Gia đình':'Family','Bạn bè':'Friends','Người quen':'Acquaintances'},old.relation||(category!=='all'?category:''))+field('Birth year','year',old.year,'number','min="1900" max="'+today.slice(0,4)+'"')+field('Phone','phone',old.phone,'tel','maxlength="25"')
 if(type==='gift')body+=field('Estimated price','price',old.price,'text','maxlength="50"')
 if(type==='gift'||type==='place')body+=field('Address','address',old.address,'text','maxlength="300"')+field(type==='place'?'Google Maps link':'Shop or Google Maps link','url',old.url,'url','placeholder="https://…" maxlength="2000" pattern="https?://.+"')
 body+=`<label>Notes<textarea name="note" maxlength="3000" placeholder="Add details…">${h(old.note)}</textarea></label>`+external(old)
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
 commit(id?'Updated':'Added to '+(type==='event'?'calendar':type==='person'?'contacts':'notebook'))
 },id&&(!cycle||db.cycle)?()=>{
 if(cycle)db.cycle=null
 else if(ann)db.ann=false
 else db.items=db.items.filter(e=>e.id!==id)
 commit('Deleted')
 }:null)
}
function alertList(){
 db.seen=today;localStorage.setItem(KEY,JSON.stringify(db));render()
 let soon=occurrences(db,today,add(today,7))
 show('Notifications',`<div class="heading"><b>Next 7 days</b>${link('remind','Reminder settings')}</div>${soon.map(eventRow).join('')||empty('No events this week')}`)
}
function notifySettings(){
 form('Reminders',field('Local reminder time','at',db.at,'time','required')+check('notify','Notify while the site is open',db.notify)+check('ext','Chrome / Edge extension reminders',db.ext)+
 '<p class="hint">The extension works while your browser is running, even with the tab closed. Only reminders for the next 365 days are shared, excluding notes and samples. Save the time before exporting to email.</p>'+
 options([['extension','download','Download extension','Chrome / Edge on desktop'],['email','mail','Gmail reminders','Schedule using your Google account']]),async o=>{
 if(o.notify&&(!('Notification' in window)||await Notification.requestPermission()!=='granted')){toast('Browser notifications are blocked');return}
 let disable=db.ext&&!o.ext
 db.at=o.at;db.notify=!!o.notify;db.ext=!!o.ext
 if(disable)postSchedule([])
 commit(db.ext&&!extensionHere?'Saved. Install the extension and reload.':'Reminder time saved')
 })
}
let extensionHere=false
function postSchedule(entries){if(location.origin!=='null')window.postMessage({source:'thuong-plan',entries,at:db.at},location.origin)}
function syncExtension(){if(db.ext&&extensionHere)postSchedule(reminders(db))}
window.addEventListener('message',e=>{if(e.source===window&&e.origin===location.origin&&e.data?.source==='thuong-installed'){extensionHere=true;syncExtension()}})
function extension(){
 show('Chrome / Edge extension',`<p>${extensionHere?'Extension connected.':'Install the extension for reminders with this tab closed.'}</p><ol><li>Download and unzip the ZIP file.</li><li>Open <b>chrome://extensions</b> or <b>edge://extensions</b>. Enable Developer mode.</li><li>Click Load unpacked and choose the folder containing manifest.json.</li><li>Reload Thương, enable extension reminders and save.</li></ol><a class="primary" download href="Thuong-extension.zip">${icon('download')}Download extension</a>${btn('remind','Back','soft wide')}`)
}
function emailCode(){
 const tasks=reminders(db).map(e=>[e.day,e.text])
 return `// Thương • One year of reminders, sent only to the account running this script.
const schedule = ${JSON.stringify(tasks,null,1)};
function setup(){
 const address=Session.getEffectiveUser().getEmail();
 if(!address)throw Error("Google address unavailable");
 PropertiesService.getScriptProperties().setProperty('to',address);
 for (const t of ScriptApp.getProjectTriggers()) if(t.getHandlerFunction()==='notify')ScriptApp.deleteTrigger(t);
 ScriptApp.newTrigger('notify').timeBased().everyDays(1).atHour(${+db.at.slice(0,2)}).nearMinute(${+db.at.slice(-2)}).inTimezone('${Intl.DateTimeFormat().resolvedOptions().timeZone}').create();
}
function notify(){
 const today=Utilities.formatDate(new Date(),'${Intl.DateTimeFormat().resolvedOptions().timeZone}','yyyy-MM-dd');
 const lines=schedule.filter(row=>row[0]===today).map(row=>row[1]);
 if(lines.length)MailApp.sendEmail(PropertiesService.getScriptProperties().getProperty('to'),'Thương · Your reminders',lines.join('\\n'));
}`
}
function email(){
 show('Gmail reminders',`<p>This script schedules ${reminders(db).length} reminders over the next 365 days, sent to your Google account around ${db.at}.</p><ol><li>Copy the code and open <a href="https://script.google.com/home" target="_blank" rel="noreferrer">Google Apps Script</a>.</li><li>Create a new project and replace the file contents with the code below.</li><li>Select function <b>setup</b>, click Run and grant permissions after reviewing the code.</li></ol><p class="hint">Code contains dates and event titles. After changes or one year, replace it and rerun setup in the same project. Delete the notify trigger to stop.</p><textarea aria-label="Apps Script code" id="code" readonly>${h(emailCode())}</textarea>${btn('copy',icon('copy')+'Copy code','primary wide')}${btn('remind','Back','soft wide')}`)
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
 }catch{toast('Notifications unavailable on this device')}
}
function navigate(k,cat='all'){
 page=k;category=cat;query='';sheet.close();render();window.scrollTo(0,0)
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 const [a,k]=el.dataset.a.split(':')
 switch(a){
 case 'nav':navigate(k);return
 case 'search':show('Search',finder('global')+'<div id="found">'+searchAll('')+'</div>');$('#global').focus();return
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
 case 'copy':$('#code').select();try{await navigator.clipboard.writeText($('#code').value);toast('Code copied')}catch{toast('Use Copy on the selected code')}return
 case 'mode':calMode=k==='0'?'month':'all';break
 case 'month':{let d=dateObj(month+'-01');d.setMonth(d.getMonth()+Number(k));if(d.getFullYear()<1900||d.getFullYear()>2200)return;selected=iso(d);month=selected.slice(0,7);break}
 case 'day':case 'today':selected=k||today;month=selected.slice(0,7);break
 case 'clear':confirmAction('Remove samples?','Keep your saved entries, profiles and holidays.',()=>{db.items=db.items.filter(e=>!e.sample);commit('Samples removed')});return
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
 confirmAction('Replace data?','The backup will replace entries on this device.',()=>{db={...x,notify:db.notify,ext:db.ext,sent:[]};commit('Restored')},'Restore')
 }catch{toast('Could not read backup')}
}
for(let dialog of [sheet,confirmBox])dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){db=JSON.parse(e.newValue);render()}})
if(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'){
 navigator.serviceWorker?.register('./sw.js').catch(()=>{})
 window.postMessage({source:'thuong-check'},location.origin)
 setInterval(checkNow,60000);setTimeout(checkNow,1500)
}

;
function periodOn(day){
 const c=db.cycle
 if(!c)return null
 const records=logs().slice().sort((a,b)=>b.date.localeCompare(a.date))
 const prev=records.find(x=>x.date<=day)
 if(!prev)return null
 const gap=diff(day,prev.date),forecast=prev.date===c.date&&gap>=c.interval
 const start=forecast?add(prev.date,Math.floor(gap/c.interval)*c.interval):prev.date
 const num=diff(day,start)+1,knownEnd=!forecast&&prev.end
 const duration=knownEnd?diff(prev.end,start)+1:Number(c.duration)||5
 if(num>duration)return null
 const estimate=forecast||(!knownEnd&&num>1)
 const tone=Math.round(78-53*Math.max(0,num-2)/Math.max(1,duration-2))
 return {num,estimate,tone,text:'Period · day '+num+(estimate?' (estimated)':' (logged)')}
}
function calendarCell(day,events,compact,muted){
 const period=periodOn(day),mark=events.filter(x=>x.kind!=='cycle')
 const current=day===(compact?today:selected)
 const style=[current?'chosen':'',day===today?'now':'',muted?'dim':'',period?'rose':'',period?.estimate?'predicted':'',mark.length?'hasItem':''].join(' ')
 const hint=[fmt(day),period?.text,...mark.map(x=>x.title)].filter(Boolean).join(' · ')
 const e=mark[0]
 const stamp=e?'<span class="dayStamp '+kinds[e.kind][2]+'">'+icon(e.type==='note'?'notebook-pen':kinds[e.kind][0],compact?13:16)+(mark.length>1?'<em>+</em>':'')+'</span>':''
 return `<button type="button" class="${style}" data-a="${compact?'peek':'day'}:${day}" data-day="${day}" aria-label="${h(hint)}" style="--rose:${period?.tone||0}%">${+day.slice(-2)}${stamp}</button>`
}
function legend(){
 return db.cycle?'<div class="cycleLegend"><span><i></i>Logged</span><span><i></i>Estimated</span>'+link('edit:cycle','Cycle details')+'</div>':''
}
function dayInfo(day,hover=false){
 const events=occurrences(db,day,day).filter(e=>e.kind!=='cycle'),period=periodOn(day)
 const rows=events.map(e=>{
 const [i,t,color]=kinds[e.kind]
 let html='<span class="square '+color+'">'+icon(e.type==='note'?'notebook-pen':i,20)+'</span><span class="info"><b>'+h(e.title)+'</b>'+(e.note?'<small>'+h(e.note)+'</small>':'')+'</span>'
 return hover?'<div class="peekRow">'+html+'</div>':btn('edit:'+e.id,html,'peekRow')
 }).join('')
 return '<div class="dayDetails">'+(period?btn('edit:cycle',icon('droplet',17)+period.text,'periodText'):'')+rows+(!events.length&&!period?'<p class="freeDay">No events or notes on this day.</p>':'')+'</div>'
}
function daySheet(day){
 selected=day;month=day.slice(0,7)
 show(fmt(day),dayInfo(day)+'<div class="dayActions">'+btn('addHere',icon('calendar-plus',18)+'Event','primary')+btn('dateNote',icon('notebook-pen',18)+'Notes','soft')+'</div>'+btn('expandHere','View month','link wide'),'detailSheet')
}
const popup=document.createElement('div')
popup.className='dayHover'
popup.setAttribute('role','tooltip')
function hideHover(){popup.remove()}
function pointDay(el){
 if(!el||!el.isConnected)return
 hideHover()
 const day=el.dataset.day
 popup.innerHTML='<b>'+fmt(day)+'</b>'+dayInfo(day,true)
 ;(el.closest('dialog')||document.body).append(popup)
 const b=el.getBoundingClientRect(),r=popup.getBoundingClientRect()
 popup.style.left=Math.max(8,Math.min(innerWidth-r.width-8,b.left+(b.width-r.width)/2))+'px'
 popup.style.top=(b.top>r.height+12?b.top-r.height-7:Math.min(innerHeight-r.height-8,b.bottom+8))+'px'
}
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')pointDay(e.target.closest('[data-day]'))})
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-day]')!==e.relatedTarget?.closest?.('[data-day]'))hideHover()})
document.addEventListener('focusin',e=>{if(e.target.matches('[data-day]:focus-visible'))pointDay(e.target)})
document.addEventListener('focusout',hideHover)
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideHover()})
document.addEventListener('scroll',hideHover,true)
document.addEventListener('click',e=>{
 hideHover()
 const button=e.target.closest('[data-a]')
 if(!button)return
 const [action,d]=button.dataset.a.split(':')
 if(action==='peek'||action==='day'&&matchMedia('(max-width:880px)').matches){
 e.stopImmediatePropagation();daySheet(d)
 }else if(action==='expandHere'){popCalendar(selected)}
 else if(action==='addHere'){edit('event',undefined,selected)}
},true)

;
const glyphs=['💙','📝','🌷','🍓','☕','🍜','🎀','🎂','📍','🎬','🧸','🎵','📷','💌','🌙','💡','🐾','✈️','🎓','🌊']
const outfits=['School','Hoodie','Blazer','City walk','With a cat']
function look(sex){let n=Number(db.persona?.[sex]);return sex+(n>=1&&n<=5&&Number.isInteger(n)?n:2)}
function dock(){
return '<div class="dock">'+[["persona","user-round","Info"],["edit:cycle","droplet","Cycle"],["nav:people","users-round","Contacts"]].map(([a,i,label])=>btn(a,icon(i,19)+label)).join('')+'</div>'
}
function miniMonth(){
 let cur=dateObj(today),m=cur.getMonth(),y=cur.getFullYear(),first=iso(new Date(y,m,1)),start=add(first,-((dateObj(first).getDay()+6)%7))
 let last=iso(new Date(y,m+1,0)),events=occurrences(db,start,add(start,41))
 return `<section class="panel miniMonth"><div class="heading">${btn('expand',icon('calendar-days')+' '+cur.toLocaleString('en',{month:'long'})+', '+y,'monthName')}${ico('expand','expand','Expand calendar')}</div>
 <div class="weekLabels">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(t=>'<small>'+t+'</small>').join('')}</div><div class="grid">${Array.from({length:Math.ceil((diff(last,start)+1)/7)*7},(_,n)=>{
 let day=add(start,n)
 return calendarCell(day,events.filter(x=>x.day===day),true,day<first||day>last)}).join('')}</div></section>`
}
function popCalendar(day){
 selected=day;month=day.slice(0,7);calMode='month';show('Calendar',calendar(),'fullCalendar')
}
function quickPanel(){
return '<section class="panel scratch">'+heading('notebook-pen','Quick note',ico('quick','expand','Expand quick note'))+'<textarea id="scratch" aria-label="Quick note" placeholder="Something to remember about her?" maxlength="8000">'+h(db.quick)+'</textarea><div class="bar"><small data-save>Autosave</small>'+link('fileQuick','Save as note')+'</div></section>'
}
function noteCard(e){
 return `<article class="entry"><button data-a="edit:${h(e.id)}" class="entryMain"><span class="entryhead"><span class="mini blue">${h(e.emoji)}</span><span class="info"><small>${e.date?fmt(e.date):'Notes'}</small><b>${h(e.title)}</b></span>${icon('pencil',17)}</span><span class="note">${h(e.note)}</span></button></article>`
}
function notesPage(){
 return `<div class="noteLayout">${quickPanel()}<section><div class="bar"><h2>Things to remember</h2>${finder('noteFilter')}</div><div class="cards" id="noteList">${noteList('')}</div></section></div>`
}
function noteList(q){return db.items.filter(e=>e.type==='note'&&matches(e,q)).map(noteCard).join('')||empty('Tap Add new to create a separate note.')}
function noteEditor(id,quick=false,day=''){
 let x=get(id)||{}
 let extras=(x.extra||[]).map(([k,v])=>extra(k,v)).join('')
 form(id?'Edit note':'New note',`<div class="glyphs">${glyphs.map(g=>`<label><input type="radio" name="emoji" value="${g}" ${(x.emoji||glyphs[0])===g?'checked':''}><span>${g}</span></label>`).join('')}</div>`+
 field('Note title','title',x.title,'text','maxlength="100" required placeholder="Our first meeting…"')+
 `<label>Content<textarea name="note" maxlength="8000">${h(quick?db.quick:x.note)}</textarea></label>
 <details ${x.date||day?'open':''}><summary>Add to calendar & remind me</summary>${field('Day','date',x.date||day,'date','min="1900-01-01" max="2200-12-31"')+select('Repeat','repeat',{none:'Once',month:'Every month',year:'Every year'},x.repeat||'year')+select('Remind me','lead',{0:'On the day',1:'1 day before',3:'3 days before','-1':'No reminder'},x.lead??0)}<small>Leave the date blank for a standalone note. Enable notifications in Settings.</small></details>
 <details ${extras?'open':''}><summary>Custom fields</summary><div id="extras">${extras}</div>${link('extra','+ Add field')}</details>`,o=>{
 const extra=[...document.querySelectorAll('.extra')].map(el=>[...el.querySelectorAll('input')].map(i=>i.value.trim())).filter(a=>a.some(Boolean))
 db.items=db.items.filter(e=>e.id!==id)
 db.items.unshift({...o,extra,type:'note',lead:Number(o.lead),kind:'love',id:id||uid()})
 if(quick)db.quick=''
 commit()
 },id?()=>{db.items=db.items.filter(e=>e.id!==id);commit('Note deleted')}:null)
}
function extra(k='',v=''){return '<div class="extra"><input placeholder="Field name" maxlength="50" value="'+h(k)+'"><input placeholder="Content" maxlength="300" value="'+h(v)+'">'+ico('delField','x','Remove field')+'</div>'}
function persona(){
 const p=db.persona||{}
 const outfitsFor=(sex,label)=>`<div class="avatarOptions"><b>${label}</b><div>${outfits.map((o,i)=>`<label><input type="radio" name="${sex}" value="${i+1}" ${look(sex)===sex+(i+1)?'checked':''}><span><img src="${sex}${i+1}.webp" alt="">${o}</span></label>`).join('')}</div></div>`
 const measure=(k,t)=>field(t,k,p[k],'number','min="0" max="500" step="0.1"')
 form('Info','<div class="closet"><div class="stage"></div><small id="stageHint">Loading avatars…</small><div class="chips">'+btn('girlStyle','Her','active')+btn('boyStyle','You')+'</div><div id="girlStyle">'+outfitsFor('girl','')+'</div><div id="boyStyle" hidden>'+outfitsFor('boy','')+'</div></div>'+
 field('Her name','name',db.her,'text','required maxlength="28"')+
 '<div class="two">'+field('Date of birth','birth',p.birth,'date','min="1900-01-01" max="'+today+'"')+field('Time of birth','hour',p.hour,'time')+'</div>'+
 check('birthday','Add birthday and remind me 3 days before',p.birthday)+
 field('School','school',p.school,'text','maxlength="120"')+
 field('Skin tone','tone',p.tone,'text','maxlength="80" placeholder="E.g. neutral or warm"')+
 '<details><summary>Measurements & clothing</summary><div class="two">'+measure('height','Height (cm)')+measure('weight','Weight (kg)')+measure('bust','Bust (cm)')+measure('waist','Waist (cm)')+measure('hips','Hips (cm)')+field('Shoe size','shoe',p.shoe)+'</div>'+field('Clothing size','size',p.size)+'</details>'+
 '<small>Only save information she agrees to share. This demo stores data in your browser. Use fictional details.</small>',
 o=>{db.her=o.name;db.persona=o;commit()},db.persona?()=>{delete db.persona;commit('Extra information deleted')}:null)
 sheet.classList.add('profileSheet')
 $('form').addEventListener('change',e=>{if(['girl','boy'].includes(e.target.name))showModels()})
 showModels()
}
async function showModels(){
 window.release3d?.()
 const outfit=s=>s+document.querySelector('input[name='+s+']:checked').value
 let boy=outfit('boy'),girl=outfit('girl')
 const prev=$('.stage'),el=prev.cloneNode(false)
 prev.replaceWith(el)
 el.innerHTML='<img src="'+boy+'.webp" alt=""><img src="'+girl+'.webp" alt="">'
 $('#stageHint').textContent='Loading avatars…'
 try{const module=await import('./duet.js');if(el.isConnected&&sheet.open)await module.mount(el,boy,girl)}catch{if($('#stageHint')&&el.isConnected)$('#stageHint').textContent='2D avatars'}
}
function logs(){
 return db.cycle?.logs|| (db.cycle?[{id:db.cycle.id||'legacy',date:db.cycle.date,note:db.cycle.note||''}]:[])
}
function cyclePanel(){
 const c=db.cycle,L=logs(),days=c?diff(today,c.date)+1:0,left=c?c.interval-days+1:0
 const tip=!c?'Start with the first day of the last period. Use test data. Only log real information with her consent.':days<=(L[0]?.end?diff(L[0].end,c.date)+1:(c.duration||5))?'Ask if she wants to rest or use a heat pack. If pain is unusually severe, help her seek medical care.':left<0?'The estimate has passed. Check with her before logging a new period.':left<=3?'Her period may be near. Ask if she needs supplies or a change of plans.':'Suggest a date and ask what she feels like doing.'
 show('Cycle log',`<div class="cycleCard">${icon('droplet',30)}<h2>${c?'Day '+days:'No periods logged'}</h2>${c?'<b>Next estimate '+fmt(add(c.date,c.interval))+'</b><br>Cycle '+c.interval+' days · Period '+(c.duration||5)+' days':''}<p>${tip}</p></div>
 ${btn('log',icon('plus')+' Log period','primary wide')}
 <p class="hint">Pink fades after the first two days as an illustration. It does not indicate actual flow. Dashed borders show estimates. Do not use for contraception. <a href="https://www.nhs.uk/conditions/periods/" target="_blank" rel="noreferrer">NHS guidance</a></p>
 ${L.map(x=>btn('log:'+x.id,icon('droplet')+'<span class="info"><b>'+fmt(x.date)+'</b><small>'+h(x.note||'Start date')+'</small></span>'+icon('pencil'),'option')).join('')}`)
}
function logEditor(id){
 const L=logs(),x=L.find(l=>l.id===id)||{},c=db.cycle||{}
 function update(records,opts){
 records.sort((a,b)=>b.date.localeCompare(a.date))
 db.cycle=records.length?{date:records[0].date,logs:records,interval:+opts.interval,duration:+(opts.duration||5),lead:+opts.lead,title:c.title||'Estimated period'}:null
 commit();cyclePanel()
 }
 form(id?'Edit period':'Log period',field('Start date','date',x.date||today,'date','required min="1900-01-01" max="'+today+'"')+
 field('End date if known','end',x.end,'date','min="1900-01-01" max="'+today+'"')+
 field('Estimated period length','duration',c.duration||5,'number','required min="1" max="90"')+
 field('Cycle length (days)','interval',c.interval||28,'number','required min="1" max="365"')+
 select('Discreet reminder','lead',{0:'On the day',1:'1 day before',2:'2 days before',3:'3 days before','-1':'No reminder'},c.lead??2)+
 '<label>Private note<textarea name="note" maxlength="1000">'+h(x.note)+'</textarea></label><small>These estimates apply to the whole calendar. External notifications hide the period title.</small>',o=>{
 if(o.end&&o.end<o.date)return toast('End date must be on or after the start')
 if(L.some(l=>l.date===o.date&&l.id!==id))return toast('A period already starts on this date')
 update([...L.filter(l=>l.id!==id),{id:id||uid(),date:o.date,end:o.end,note:o.note}],o)
 },id?()=>update(L.filter(l=>l.id!==id),c):null)
}
let saveTimer
document.addEventListener('input',e=>{
 if(e.target.id==='noteFilter')$('#noteList').innerHTML=noteList(e.target.value)
 if(['scratch','scratchLarge'].includes(e.target.id)){
 db.quick=e.target.value
 const other=document.querySelector(e.target.id==='scratch'?'#scratchLarge':'#scratch')
 if(other)other.value=db.quick
 const status=document.querySelectorAll('[data-save]')
 try{localStorage.setItem(KEY,JSON.stringify(db));markDirty(true);status.forEach(el=>el.textContent='Saved locally')}
 catch{status.forEach(el=>el.textContent='Unsaved · Copy your note before leaving')}
 }
})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 const [a,k]=el.dataset.a.split(':')
 if(sheet.classList.contains('fullCalendar')&&sheet.open&&['month','mode','day','today','new'].includes(a)){
 e.stopImmediatePropagation()
 if(a==='new')return edit('event',undefined,selected)
 if(a==='mode')calMode=k==='0'?'month':'all'
 if(a==='month'){let d=dateObj(month+'-01');d.setMonth(d.getMonth()+Number(k));selected=iso(d)}
 if(a==='day'||a==='today')selected=k||today
 month=selected.slice(0,7);show('Calendar',calendar(),'fullCalendar');return
 }
 if(a==='edit'&&k==='birth'){e.stopImmediatePropagation();return persona()}
 switch(a){
 case 'expand':case 'peek':popCalendar(k||today);break
 case 'persona':persona();break
 case 'boyStyle':case 'girlStyle':
 for(const style of ['girlStyle','boyStyle']){$('#'+style).hidden=style!==a;$('[data-a='+style+']').classList.toggle('active',a===style)}
 break
 case 'log':logEditor(k);break
 case 'extra':$('#extras').insertAdjacentHTML('beforeend',extra());break
 case 'delField':el.closest('.extra').remove();break
 case 'quick':show('Quick note',quickPanel().replace('id="scratch"','id="scratchLarge"'));$('#scratchLarge').focus();break
 case 'fileQuick':noteEditor(null,true);break
 case 'dateNote':noteEditor(null,false,selected);break
 }
},true)
sheet.addEventListener('close',()=>{window.releaseCamera?.();window.release3d?.();if($('#scratch'))$('#scratch').value=db.quick||''})


;
let pose=0,mirror=1,stream,facing='environment',alpha=.96,groupNo=0,camToken=0
const tr=(vi,en)=>document.documentElement.lang==='en'?en:vi
const range=(n,start)=>Array.from({length:n},(_,i)=>start+i)
function collections(){
 const full=range(50,0),trip=range(16,50),street=range(12,66),portrait=range(4,78),pairs=range(16,82)
 let ids=[66,51,84,78,13,59,75,40,92,50,68,21,80,85,64,67,31,61]
 let all=[...new Set([...ids,...trip,...street,...pairs,...portrait,...full])]
 return [[tr('All','All'),all],[tr('Phong cảnh','Scenery'),trip],[tr('Đường phố','Streets'),street],[tr('Ảnh đôi','Couples'),pairs],[tr('Cận cảnh','Close-ups'),portrait],[tr('Toàn thân','Full body'),full]]
}
function thumb(i,gallery=false){
 return btn((gallery?'choosePose:':'pose:')+i,'<img loading="lazy" src="poses/'+i+'.webp" alt="">',!gallery&&pose===i?'picked':'',tr('Mẫu ','Pose ')+(i+1))
}
function camera(){
 let groups=collections()
 show(tr('Chọn mẫu chụp','Choose a pose'),'<div class="poseFilters">'+groups.map(([label],i)=>btn('album:'+i,label,groupNo===i?'active':'')).join('')+'</div><div class="poseGrid">'+groups[groupNo][1].map(i=>thumb(i,true)).join('')+'</div><small>'+tr('98 ảnh mẫu tạo bằng AI · Ảnh chụp của bạn chỉ xử lý trên thiết bị.','98 AI-generated references · Your photos stay on your device.')+'</small>','album')
}
function poseStrip(){
 return collections()[groupNo][1].map(i=>thumb(i)).join('')
}
function displayFrame(){
 const guide=$('#guide');if(!guide)return
 if(guide.dataset.id!==String(pose)){
 guide.dataset.id=pose
 guide.innerHTML='<img alt="" src="poses/'+pose+'.svg">'
 $('#refPhoto').src='poses/'+pose+'.webp'
 }
 guide.style.transform='scaleX('+mirror+')'
 guide.style.opacity=alpha
}
function textTip(t){const el=$('#camTip');if(el&&el.textContent!==t)el.textContent=t}
function resetTip(){
 if(!assist)textTip(tr('Căn theo đường viền trắng','Line up with the white outline'))
}
let assist=false,modelTask,tipTimer,tilt=0,focusPoint
function readTilt(e){
 const r=Math.abs(e.gamma)
 tilt=Number.isFinite(r)&&Math.abs(e.beta)>35&&Math.abs(e.beta)<145?Math.min(r,180-r):0
}
function stopAssist(){
 assist=false;clearTimeout(tipTimer);tilt=0;focusPoint=null
 window.removeEventListener('deviceorientation',readTilt)
 $('#smart')?.setAttribute('aria-pressed','false')
 resetTip()
}
function personBox(data,w,H,pt){
 let regions=[],seen=new Uint8Array(w*H),q=new Int32Array(w*H)
 for(let i=0;i<w*H;i++){
 if(seen[i]||!data[i])continue
 let x0=w,x1=0,y0=H,y1=0,n=1,d=1e9
 q[0]=i;seen[i]=1
 for(let j=0;j<n;j++){
 let k=q[j],x=k%w,y=k/w|0
 x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1)
 if(pt)d=Math.min(d,(x-w*pt[0])**2+(y-H*pt[1])**2)
 for(let l of [k-1,k+1,k-w,k+w])if(data[l]&&!seen[l]&&Math.abs(l%w-x)<=1){seen[l]=1;q[n++]=l}
 }
 if(n>w*H*.001)regions.push({x:(x1+x0)/2/w,y:(y1+y0)/2/H,h:(y1-y0+1)/H,n,d})
 }
 return regions.sort((a,b)=>pt?a.d-b.d:b.n-a.n)[0]
}
function aim(now,target){
 if(tilt>7)return tr('Giữ máy thẳng','Level your phone')
 if(!now||!target)return tr('Canh theo viền hoặc chạm vào người','Follow the outline or tap the subject')
 if(now.h>target.h*1.19)return tr('Lùi lại một chút','Step back a little')
 if(now.h<target.h*.81)return tr('Lại gần hơn','Move closer')
 let x=now.x-(mirror===1?target.x:1-target.x),y=now.y-target.y
 if(Math.abs(x)>.075)return x>0?tr('Hướng máy sang phải →','Pan right →'):tr('← Hướng máy sang trái','← Pan left')
 if(Math.abs(y)>.068)return y>0?tr('Hạ máy xuống ↓','Tilt down ↓'):tr('Nâng máy lên ↑','Tilt up ↑')
 return tr('Đẹp rồi, chụp thôi!','Looks good, take the shot!')
}
async function toggleAssist(){
 if(assist)return stopAssist()
 assist=true
 const frame=$('#frame'),smart=$('#smart')
 smart.setAttribute('aria-pressed','true')
 textTip(tr('Đang tải bộ căn hình…','Loading framing guide…'))
 try{
 let D=window.DeviceOrientationEvent
 if(D?.requestPermission)D.requestPermission().then(v=>{if(v==='granted'&&assist)window.addEventListener('deviceorientation',readTilt)}).catch(()=>{})
 else window.addEventListener('deviceorientation',readTilt)
 if(!modelTask)modelTask=import('./vision/vision_bundle.mjs').then(({ImageSegmenter})=>ImageSegmenter.createFromOptions({wasmLoaderPath:new URL('vision/vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath:new URL('vision/vision_wasm_internal.wasm',document.baseURI).href},{baseOptions:{modelAssetPath:'vision/person.tflite'},outputCategoryMask:false,outputConfidenceMasks:true}))
 const model=await modelTask,c=document.createElement('canvas'),w=c.width=144,H=c.height=192,ctx=c.getContext('2d',{willReadFrequently:true})
 let lastPose=-1,target,prev
 function check(){
 if(!frame.isConnected||!assist||!sheet.open)return
 try{
 let ref=$('#guide img')
 if(!ref?.naturalWidth){textTip(tr('Đang chờ khung…','Waiting for outline…'));return}
 if(lastPose!==pose){
 ctx.clearRect(0,0,w,H);ctx.drawImage(ref,0,0,w,H)
 let pixels=ctx.getImageData(0,0,w,H).data
 target=personBox(Uint8Array.from({length:w*H},(_,i)=>pixels[i*4+3]),w,H)
 lastPose=pose;prev=null
 }
 let el=$('#photoBase').hidden?$('#lens'):$('#photoBase'),W=el.videoWidth||el.naturalWidth,B=el.videoHeight||el.naturalHeight
 if(!W||!B){textTip(tr('Đang chờ hình ảnh…','Waiting for an image…'));return}
 let cw=Math.min(W,B*.75),ch=cw/.75
 ctx.drawImage(el,(W-cw)/2,(B-ch)/2,cw,ch,0,0,w,H)
 model.segment(c,r=>{
 let mask=r.confidenceMasks.at(-1),now=personBox(Uint8Array.from(mask.getAsFloat32Array(),p=>p>.61?1:0),mask.width,mask.height,focusPoint)
 if(now&&focusPoint)focusPoint=[now.x,now.y]
 const tip=aim(now,target)
 if(tip===prev)textTip(tip)
 prev=tip
 })
 }catch{stopAssist();return}finally{if(assist)tipTimer=setTimeout(check,360)}
 }
 check()
 }catch{modelTask=null;if(frame.isConnected){stopAssist();textTip(tr('Căn thủ công theo viền trắng','Use the white outline to frame manually'))}}
}
function studio(){
 show(tr('Chụp ảnh','Take a photo'),'<div class="studio"><div class="viewport"><div id="camTip" aria-live="polite"></div><div id="frame"><video id="lens" playsinline muted autoplay></video><img id="photoBase" hidden alt=""><div id="guide"></div><div id="thirds" hidden></div><span id="camNotice">'+tr('Đang mở camera…','Opening camera…')+'</span></div></div>'+
 '<div class="tools"><div class="shutterBar">'+btn('camera','<img alt="" id="refPhoto">','reselect',tr('Đổi mẫu','Change pose'))+btn('shoot',icon('camera',24)+tr('Chụp','Capture'),'primary shutter')+ico('flip','switch-camera',tr('Đổi camera','Flip camera'))+'</div>'+
 '<div id="poses">'+poseStrip()+'</div><div class="lensOptions"><button id="smart" type="button" aria-pressed="false">'+icon('scan',16)+tr('Căn tự động','Auto guide')+'</button>'+ico('mirror','flip-horizontal',tr('Lật dáng','Mirror'))+ico('grid','grid-3x3',tr('Lưới','Grid'))+ico('photo','image',tr('Chọn ảnh','Use photo'))+'</div>'+
 '<input type="file" id="photofile" accept="image/*" hidden><small>'+tr('Chạm vào người để căn tự động trên máy. Ảnh lưu không có khung.','Tap the subject for on-device guidance. Outlines are never saved.')+'</small></div></div>','studioSheet')
 mirror=1;displayFrame();resetTip();openLens()
 $('#poses .picked').scrollIntoView({block:'nearest',inline:'center'})
 $('#smart').onclick=toggleAssist
 let base=$('#photoBase'),frame=$('#frame')
 frame.onclick=e=>{
 let b=frame.getBoundingClientRect()
 focusPoint=[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
 if(!assist)toggleAssist()
 }
 $('#photofile').onchange=e=>{
 const f=e.target.files[0];if(!f)return
 const url=URL.createObjectURL(f)
 base.onload=()=>{URL.revokeObjectURL(url);if(!base.isConnected)return;camToken++;base.hidden=false;$('#camNotice').hidden=true;stream?.getTracks().forEach(t=>t.stop())}
 base.src=url
 }
 window.releaseCamera=()=>{stopAssist();camToken++;stream?.getTracks().forEach(t=>t.stop());window.releaseCamera=null}
}
sheet.addEventListener('close',()=>{if(!sheet.open)window.releaseCamera?.()})

async function openLens(){
 const video=$('#lens'),notice=$('#camNotice'),token=++camToken
 stream?.getTracks().forEach(t=>t.stop())
 try{
 const live=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1920}},audio:false})
 if(token!==camToken||!video.isConnected){live.getTracks().forEach(t=>t.stop());return}
 stream=live;video.srcObject=live;await video.play();notice.hidden=true
 }catch{if(token!==camToken)return;notice.hidden=false;notice.textContent='Camera unavailable. Allow camera access or try a photo.'}
}
function shoot(){
 const el=$('#photoBase').hidden?$('#lens'):$('#photoBase'),w=el.videoWidth||el.naturalWidth,H=el.videoHeight||el.naturalHeight
 if(!w||!H||el.tagName==="VIDEO"&&el.readyState<2)return toast('Open the camera or choose a photo first')
 let canvas=document.createElement('canvas'),a=.75
 canvas.width=Math.floor(Math.min(w,H*a));canvas.height=Math.floor(canvas.width/a)
 canvas.getContext('2d').drawImage(el,(w-canvas.width)/2,(H-canvas.height)/2,canvas.width,canvas.height,0,0,canvas.width,canvas.height)
 canvas.toBlob(blob=>{
 const url=URL.createObjectURL(blob)
 confirmBox.innerHTML='<img class="shot" src="'+url+'" alt="Captured photo"><div class="buttons">'+btn('cancel','Retake','soft')+'<a download="Thuong-'+Date.now()+'.jpg" class="primary" href="'+url+'">Save photo</a></div>'
 confirmBox.showModal();confirmBox.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
 },'image/jpeg',.96)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 const [a,k]=el.dataset.a.split(':')
 if(a==='camera')return camera()
 if(a==='album'){groupNo=+k;return camera()}
 if(a==='choosePose'){pose=+k;return studio()}
 if(!sheet.open||!$('#frame'))return
 if(a==='pose'){pose=+k;focusPoint=null;mirror=1;$('#poses .picked')?.classList.remove('picked');el.classList.add('picked');displayFrame()}
 if(a==='mirror'){mirror*=-1;displayFrame()}
 if(a==='grid')$('#thirds').hidden=!$('#thirds').hidden
 if(a==='photo')$('#photofile').click()
 if(a==='flip'){if($('#photoBase').hidden)facing=facing==='environment'?'user':'environment';$('#photoBase').hidden=true;openLens()}
 if(a==='shoot')shoot()
})


;
const boardKey=KEY+'-board'
let posts=JSON.parse(localStorage.getItem(boardKey)||'null')||[
 {title:'Walk around Hoan Kiem Lake',address:'Hoan Kiem, Hanoi',note:'Sample · Take a late afternoon walk and bring a camera.',id:uid(),vote:0,score:0,mine:1},
 {title:'Sunset at Bach Dang Wharf',address:'District 1, HCMC',note:'Sample · Meet before sunset.',id:uid(),vote:0,score:0,mine:1}
]
const boardMsg='No places yet. Add a date idea.'
function refreshBoard(){
 if($('#postList'))$('#postList').innerHTML=postList($('#postFilter').value)
}
function changePost(action,p){
 const post=posts.find(x=>x.id===p.id)
 if(action==='vote'){post.score=post.vote=p.value}
 if(action==='remove')posts=posts.filter(x=>x.id!==p.id)
 if(action==='post'){
 if(post)Object.assign(post,p)
 else posts.unshift({...p,id:uid(),vote:0,score:0,mine:1})
 }
 posts.sort((a,b)=>b.score-a.score)
 localStorage.setItem(boardKey,JSON.stringify(posts));sheet.close();refreshBoard()
}
function markDirty(){}
const legalLinks='<div class="policyMenu"><a href="quyen-rieng-tu.html">Privacy policy</a><a href="dieu-khoan.html">Terms of use</a><a href="lien-he.html">Contact & report an issue</a><a href="thu-tuc.html">Vietnam compliance checklist</a></div>'
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-a]')?.dataset.a
 if(a==='legal')show('About the app',legalLinks)
 if(a==='privacy')show('On-device data','<p>The GitHub Pages demo uses sample data and saves changes in this browser. No real login or sync. Avoid entering personal information, especially health details or phone numbers.</p>'+legalLinks+btn('export','Back up notebook','soft wide')+btn('eraseLocal',icon('trash-2')+'Clear local data','soft wide'))
 if(a==='eraseLocal')confirmAction('Clear data on this device?','Clears the notebook, demo feed and preferences. Downloads, backups, Gmail tasks and other devices remain intact. Sample entries will reappear.',()=>{
 if(extensionHere)postSchedule([])
 localStorage.removeItem(coverStorage());localStorage.removeItem(prefKey);sessionStorage.removeItem(prefKey);localStorage.removeItem(KEY);localStorage.removeItem(boardKey);sessionStorage.removeItem('thuong-login-lab-v1')
 setTimeout(()=>location.reload(),180)
 })
})

function boardPage(){
 return '<div class="bar"><p>Demo feed · Posts and votes stay on this device.</p>'+finder('postFilter')+'</div><div id="postList" class="cards">'+postList('')+'</div>'
}
function postList(q){
return posts.filter(p=>matches(p,q)).map(p=>`<article class="entry post"><h2>${h(p.title)}</h2><small>${h(p.address)}</small><p>${h(p.note)}</p>${external(p)}<div class="buttons">${ico('up:'+p.id,'thumbs-up','Like',p.vote===1?'soft':'')}${p.score}${ico('down:'+p.id,'thumbs-down','Dislike',p.vote===-1?'soft':'')}${ico('keep:'+p.id,'bookmark','Save to Outings')}${p.mine?ico('post:'+p.id,'pencil','Edit'):''}</div></article>`).join('')||empty(q?'No places found':boardMsg)
}
function postEditor(id){
 const p=posts.find(p=>p.id===id)||{}
 form('Suggest a place','<p class="hint">This suggestion stays on your device. Avoid private information.</p>'+
 field('Place name','title',p.title,'text','required maxlength="100"')+field('Address','address',p.address,'text','maxlength="300"')+'<label>Why visit?<textarea maxlength="1200" name="note">'+h(p.note)+'</textarea></label>',
 o=>changePost('post',{...o,id}),id?()=>changePost('remove',{id}):null)
}
let geoTimer,geoController
function addressHelp(){
 let input=$('input[name=address]')
 if(!input)return
 input.autocomplete='off'
 input.parentElement.insertAdjacentHTML('afterend','<div class="geo"><label class="check"><input type="checkbox" id="geoOpt">Enable online address suggestions</label><small>When enabled, queries of 3 or more characters go to Photon. Suggestions via <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a> · Photon</small><div id="suggest"></div></div>')
 const box=$('#suggest')
 $('#geoOpt').onchange=()=>input.dispatchEvent(new Event('input'))
 input.addEventListener('input',()=>{
 let q=input.value.trim();clearTimeout(geoTimer);geoController?.abort();box.innerHTML=''
 if(q.length<3)return
 const map='<a target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)+'">Search Google Maps</a>'
 box.innerHTML=map
 if(!$('#geoOpt').checked)return
 geoTimer=setTimeout(async()=>{
 geoController=new AbortController()
 try{
 let r=await fetch('https://photon.komoot.io/api/?limit=5&lat=16.06&lon=108.2&q='+encodeURIComponent(q),{signal:geoController.signal,referrerPolicy:'no-referrer'})
 let data=await r.json()
 if(input.value.trim()!==q)return
 let names=data.features.map(f=>{let p=f.properties;return [...new Set([p.name,[p.housenumber,p.street].filter(Boolean).join(' '),p.district,p.city,p.state,p.country].filter(Boolean))].join(', ')})
 box.innerHTML=names.map((n,i)=>btn('pick:'+i,icon('map-pin',16)+h(n),'suggest')).join('')+map
 box.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{
 input.value=names[i].slice(0,300);box.innerHTML=''
 let url=$('input[name=url]')
 if(url&&(!url.value||url.dataset.auto)){url.value='https://www.google.com/maps/search/?api=1&query='+data.features[i].geometry.coordinates.slice().reverse().join(',');url.dataset.auto='1'}
 })
 }catch{box.innerHTML=map}
 },600)
 })
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 const [a,k]=el.dataset.a.split(':'),p=posts.find(x=>x.id===k)
 if(a==='nav'&&k==='board')refreshBoard()
 if(a==='post')postEditor(k)
 if(a==='up'||a==='down'){let v=a==='up'?1:-1;changePost('vote',{id:k,value:p.vote===v?0:v})}
 if(a==='keep'){db.items.unshift({type:'place',id:uid(),title:p.title,note:p.note,address:p.address});commit('Saved to Outings')}
})
document.addEventListener('input',e=>{if(e.target.id==='postFilter')$('#postList').innerHTML=postList(e.target.value)})
render()

