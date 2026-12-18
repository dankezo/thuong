const glyphs=['💙','📝','🌷','🍓','☕','🍜','🎀','🎂','📍','🎬','🧸','🎵','📷','💌','🌙','💡','🐾','✈️','🎓','🌊']
const outfits=['Đến lớp','Hoodie','Blazer','Dạo phố','Ôm mèo']
function look(sex){let n=Number(db.persona?.[sex]);return sex+(n>=1&&n<=5&&Number.isInteger(n)?n:2)}
function dock(){
return '<div class="dock">'+[["persona","user-round","Info"],["edit:cycle","droplet","Chu kỳ"],["nav:people","users-round","Danh bạ"]].map(([a,i,label])=>btn(a,icon(i,19)+label)).join('')+'</div>'
}
function miniMonth(){
 let cur=dateObj(today),m=cur.getMonth(),y=cur.getFullYear(),first=iso(new Date(y,m,1)),start=add(first,-((dateObj(first).getDay()+6)%7))
 let last=iso(new Date(y,m+1,0)),events=occurrences(db,start,add(start,41))
 return `<section class="panel miniMonth"><div class="heading">${btn('expand',icon('calendar-days')+' Tháng '+(m+1)+', '+y,'monthName')}${ico('expand','expand','Mở rộng lịch')}</div>
 <div class="weekLabels">${['T2','T3','T4','T5','T6','T7','CN'].map(t=>'<small>'+t+'</small>').join('')}</div><div class="grid">${Array.from({length:Math.ceil((diff(last,start)+1)/7)*7},(_,n)=>{
 let day=add(start,n)
 return calendarCell(day,events.filter(x=>x.day===day),true,day<first||day>last)}).join('')}</div></section>`
}
function popCalendar(day){
 selected=day;month=day.slice(0,7);calMode='month';show('Lịch',calendar(),'fullCalendar')
}
function quickPanel(){
return '<section class="panel scratch">'+heading('notebook-pen','Ghi nhanh',ico('quick','expand','Mở tờ ghi nhanh'))+'<textarea id="scratch" aria-label="Ghi nhanh" placeholder="Vừa nhớ ra điều gì về nàng?" maxlength="8000">'+h(db.quick)+'</textarea><div class="bar"><small data-save>Tự động lưu</small>'+link('fileQuick','Tách thành ghi chú')+'</div></section>'
}
function noteCard(e){
 return `<article class="entry"><button data-a="edit:${h(e.id)}" class="entryMain"><span class="entryhead"><span class="mini blue">${h(e.emoji)}</span><span class="info"><small>${e.date?fmt(e.date):'Ghi chú'}</small><b>${h(e.title)}</b></span>${icon('pencil',17)}</span><span class="note">${h(e.note)}</span></button></article>`
}
function notesPage(){
 return `<div class="noteLayout">${quickPanel()}<section><div class="bar"><h2>Những điều cần nhớ</h2>${finder('noteFilter')}</div><div class="cards" id="noteList">${noteList('')}</div></section></div>`
}
function noteList(q){return db.items.filter(e=>e.type==='note'&&matches(e,q)).map(noteCard).join('')||empty('Chọn Thêm mới để tạo tờ ghi chú riêng.')}
function noteEditor(id,quick=false,day=''){
 let x=get(id)||{}
 let extras=(x.extra||[]).map(([k,v])=>extra(k,v)).join('')
 form(id?'Sửa ghi chú':'Ghi chú mới',`<div class="glyphs">${glyphs.map(g=>`<label><input type="radio" name="emoji" value="${g}" ${(x.emoji||glyphs[0])===g?'checked':''}><span>${g}</span></label>`).join('')}</div>`+
 field('Tên ghi chú','title',x.title,'text','maxlength="100" required placeholder="Lần đầu gặp nhau…"')+
 `<label>Nội dung<textarea name="note" maxlength="8000">${h(quick?db.quick:x.note)}</textarea></label>
 <details ${x.date||day?'open':''}><summary>Gắn vào lịch & nhắc lại</summary>${field('Ngày','date',x.date||day,'date','min="1900-01-01" max="2200-12-31"')+select('Lặp lại','repeat',{none:'Một lần',month:'Mỗi tháng',year:'Mỗi năm'},x.repeat||'year')+select('Nhắc tôi','lead',{0:'Đúng ngày',1:'Trước 1 ngày',3:'Trước 3 ngày','-1':'Không nhắc'},x.lead??0)}<small>Để trống ngày nếu chỉ muốn lưu ghi chú. Bật thông báo trong Cài đặt.</small></details>
 <details ${extras?'open':''}><summary>Trường tùy chỉnh</summary><div id="extras">${extras}</div>${link('extra','+ Thêm trường')}</details>`,o=>{
 const extra=[...document.querySelectorAll('.extra')].map(el=>[...el.querySelectorAll('input')].map(i=>i.value.trim())).filter(a=>a.some(Boolean))
 db.items=db.items.filter(e=>e.id!==id)
 db.items.unshift({...o,extra,type:'note',lead:Number(o.lead),kind:'love',id:id||uid()})
 if(quick)db.quick=''
 commit()
 },id?()=>{db.items=db.items.filter(e=>e.id!==id);commit('Đã xóa ghi chú')}:null)
}
function extra(k='',v=''){return '<div class="extra"><input placeholder="Tên trường" maxlength="50" value="'+h(k)+'"><input placeholder="Nội dung" maxlength="300" value="'+h(v)+'">'+ico('delField','x','Bỏ trường')+'</div>'}
function persona(){
 const p=db.persona||{}
 const outfitsFor=(sex,label)=>`<div class="avatarOptions"><b>${label}</b><div>${outfits.map((o,i)=>`<label><input type="radio" name="${sex}" value="${i+1}" ${look(sex)===sex+(i+1)?'checked':''}><span><img src="${sex}${i+1}.webp" alt="">${o}</span></label>`).join('')}</div></div>`
 const measure=(k,t)=>field(t,k,p[k],'number','min="0" max="500" step="0.1"')
 form('Info','<div class="closet"><div class="stage"></div><small id="stageHint">Đang tải nhân vật…</small><div class="chips">'+btn('girlStyle','Nàng','active')+btn('boyStyle','Bạn')+'</div><div id="girlStyle">'+outfitsFor('girl','')+'</div><div id="boyStyle" hidden>'+outfitsFor('boy','')+'</div></div>'+
 field('Tên nàng','name',db.her,'text','required maxlength="28"')+
 '<div class="two">'+field('Ngày sinh','birth',p.birth,'date','min="1900-01-01" max="'+today+'"')+field('Giờ sinh','hour',p.hour,'time')+'</div>'+
 check('birthday','Thêm sinh nhật vào lịch, nhắc trước 3 ngày',p.birthday)+
 field('Trường học','school',p.school,'text','maxlength="120"')+
 field('Tông da','tone',p.tone,'text','maxlength="80" placeholder="Ví dụ: trung tính, thiên ấm"')+
 '<details><summary>Số đo & trang phục</summary><div class="two">'+measure('height','Cao (cm)')+measure('weight','Nặng (kg)')+measure('bust','Vòng 1 (cm)')+measure('waist','Vòng 2 (cm)')+measure('hips','Vòng 3 (cm)')+field('Cỡ giày','shoe',p.shoe)+'</div>'+field('Cỡ quần áo','size',p.size)+'</details>'+
 '<small>Chỉ lưu thông tin nàng đồng ý chia sẻ. Bản thử chỉ lưu trên trình duyệt. Dùng số liệu giả để trải nghiệm.</small>',
 o=>{db.her=o.name;db.persona=o;commit()},db.persona?()=>{delete db.persona;commit('Đã xóa thông tin mở rộng')}:null)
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
 $('#stageHint').textContent='Đang tải nhân vật…'
 try{const module=await import('./duet.js');if(el.isConnected&&sheet.open)await module.mount(el,boy,girl)}catch{if($('#stageHint')&&el.isConnected)$('#stageHint').textContent='Chế độ avatar 2D'}
}
function logs(){
 return db.cycle?.logs|| (db.cycle?[{id:db.cycle.id||'legacy',date:db.cycle.date,note:db.cycle.note||''}]:[])
}
function cyclePanel(){
 const c=db.cycle,L=logs(),days=c?diff(today,c.date)+1:0,left=c?c.interval-days+1:0
 const tip=!c?'Bắt đầu bằng ngày đầu tiên của kỳ gần nhất. Dùng dữ liệu mẫu để thử. Chỉ ghi thông tin thật khi nàng đồng ý.':days<=(L[0]?.end?diff(L[0].end,c.date)+1:(c.duration||5))?'Hỏi xem nàng muốn nghỉ ngơi hay cần túi chườm ấm. Nếu đau dữ dội hơn bình thường, hãy cùng nàng tìm hỗ trợ y tế.':left<0?'Đã qua mốc ước tính. Hỏi nàng trước khi ghi kỳ mới.':left<=3?'Sắp đến mốc dự kiến. Hỏi xem nàng có muốn chuẩn bị đồ dùng hoặc đổi lịch hẹn không.':'Gợi ý một buổi hẹn và hỏi nàng hôm nay muốn làm gì.'
 show('Nhật ký chu kỳ',`<div class="cycleCard">${icon('droplet',30)}<h2>${c?'Ngày thứ '+days:'Chưa có kỳ nào'}</h2>${c?'<b>Kỳ sau dự kiến '+fmt(add(c.date,c.interval))+'</b><br>Chu kỳ '+c.interval+' ngày · Hành kinh '+(c.duration||5)+' ngày':''}<p>${tip}</p></div>
 ${btn('log',icon('plus')+' Ghi kỳ kinh','primary wide')}
 <p class="hint">Màu hồng đậm ở hai ngày đầu rồi nhạt dần, minh họa xu hướng thường gặp. Màu không thể hiện lượng máu thực tế. Viền nét đứt là ngày ước tính. Không dùng để tránh thai. <a href="https://www.nhs.uk/conditions/periods/" target="_blank" rel="noreferrer">Tham khảo NHS</a></p>
 ${L.map(x=>btn('log:'+x.id,icon('droplet')+'<span class="info"><b>'+fmt(x.date)+'</b><small>'+h(x.note||'Ngày bắt đầu')+'</small></span>'+icon('pencil'),'option')).join('')}`)
}
function logEditor(id){
 const L=logs(),x=L.find(l=>l.id===id)||{},c=db.cycle||{}
 function update(records,opts){
 records.sort((a,b)=>b.date.localeCompare(a.date))
 db.cycle=records.length?{date:records[0].date,logs:records,interval:+opts.interval,duration:+(opts.duration||5),lead:+opts.lead,title:c.title||'Kỳ kinh dự kiến'}:null
 commit();cyclePanel()
 }
 form(id?'Sửa kỳ đã ghi':'Ghi kỳ kinh',field('Ngày bắt đầu','date',x.date||today,'date','required min="1900-01-01" max="'+today+'"')+
 field('Ngày kết thúc nếu đã biết','end',x.end,'date','min="1900-01-01" max="'+today+'"')+
 field('Số ngày hành kinh dự kiến','duration',c.duration||5,'number','required min="1" max="90"')+
 field('Khoảng cách giữa hai kỳ (ngày)','interval',c.interval||28,'number','required min="1" max="365"')+
 select('Nhắc kín đáo','lead',{0:'Đúng ngày',1:'Trước 1 ngày',2:'Trước 2 ngày',3:'Trước 3 ngày','-1':'Không nhắc'},c.lead??2)+
 '<label>Ghi chú riêng<textarea name="note" maxlength="1000">'+h(x.note)+'</textarea></label><small>Khoảng cách và số ngày dự kiến áp dụng cho toàn bộ lịch. Tên chu kỳ được ẩn trong thông báo bên ngoài.</small>',o=>{
 if(o.end&&o.end<o.date)return toast('Ngày kết thúc cần sau hoặc trùng ngày bắt đầu')
 if(L.some(l=>l.date===o.date&&l.id!==id))return toast('Đã có kỳ bắt đầu ngày này')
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
 try{localStorage.setItem(KEY,JSON.stringify(db));markDirty(true);status.forEach(el=>el.textContent='Đã lưu trên máy')}
 catch{status.forEach(el=>el.textContent='Chưa lưu · Hãy sao chép trước khi rời trang')}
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
 month=selected.slice(0,7);show('Lịch',calendar(),'fullCalendar');return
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
 case 'quick':show('Ghi nhanh',quickPanel().replace('id="scratch"','id="scratchLarge"'));$('#scratchLarge').focus();break
 case 'fileQuick':noteEditor(null,true);break
 case 'dateNote':noteEditor(null,false,selected);break
 }
},true)
sheet.addEventListener('close',()=>{window.releaseCamera?.();window.release3d?.();if($('#scratch'))$('#scratch').value=db.quick||''})

