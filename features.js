function validBackupFields(x,date){
 const text=t=>t==null||typeof t==='string'
 const fields=o=>o&&typeof o==='object'&&!Array.isArray(o)
 if(!fields(x)||!Array.isArray(x.items)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.at)||!text(x.quick))return false
 if(x.persona&&(!fields(x.persona)||x.persona.birth&&!date(x.persona.birth)))return false
 const c=x.cycle
 if(c&&(c.interval>365||c.duration!=null&&(!Number.isInteger(c.duration)||c.duration<1||c.duration>90)||
 c.logs!=null&&(!Array.isArray(c.logs)||!c.logs.length||!c.logs.every(l=>fields(l)&&date(l.date)&&(!l.end||date(l.end)&&l.end>=l.date)&&text(l.note)))))return false
 const ids=new Set()
 return x.items.every(v=>{
 if(!fields(v)||ids.has(v.id)||!['url','address','note','phone','price','emoji'].every(k=>text(v[k])))return false
 ids.add(v.id)
 if(v.type!=='note')return true
 return (!v.date||date(v.date)&&Object.hasOwn(kinds,v.kind)&&['none','month','year'].includes(v.repeat))&&
 (!v.extra||Array.isArray(v.extra)&&v.extra.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(text)))
 })
}
const eventIcons=['💙','💕','💍','💌','🌹','🌷','💐','🧸','🎂','🎁','🥳','🎉','✨','🎄','🧧','🎆','🎬','🧋','🍰','🍫','🍜','🍕','🍣','🍓','☕','🎤','🎮','🎨','📷','🎧','🌅','🌙','✈️','🚆','🚗','🏖️','🏕️','🗺️','📍','🏠','📚','🎓','💼','🗓️','⏰','📝','🐾','🌻']
function eventIcon(e,size){
 if(eventIcons.includes(e.emoji))return '<span class="eventEmoji" style="font-size:'+size+'px" aria-hidden="true">'+e.emoji+'</span>'
 return icon(e.type==='note'?'notebook-pen':kinds[e.kind]?.[0]||'calendar-days',size)
}
function eventTitle(old,label,value){
 const choice=eventIcons.includes(old.emoji)?old.emoji:''
 const tag=tr('Chọn biểu tượng','Choose icon')
 return '<div class="eventField"><label for="eventName">'+h(label)+'</label><div><button id="iconToggle" aria-expanded="false" aria-label="'+tag+'" aria-controls="eventChoices" type="button">'+eventIcon({kind:'date',...old},23)+icon('chevron-down',13)+'</button><input id="eventName" name="title" required maxlength="100" autofocus value="'+h(value)+'" placeholder="'+tr('Ví dụ: Đi xem phim','Movie night')+'"><input name="emoji" type="hidden" value="'+choice+'"></div><div hidden id="eventChoices" role="group" aria-label="'+tag+'">'+btn('setEmoji:',tr('Mặc định','Default'),'defaultEmoji')+eventIcons.map(x=>'<button type="button" data-a="setEmoji:'+x+'" aria-pressed="'+(choice===x)+'">'+x+'</button>').join('')+'</div></div>'
}
function refreshEventIcon(){
 const o=$('#iconToggle')
 if(!o)return
 const f=o.form.elements
 o.innerHTML=eventIcon({emoji:f.emoji.value,kind:f.kind?.value||'love'},23)+icon('chevron-down',13)
}
document.addEventListener('change',e=>{if(e.target.name==='kind')refreshEventIcon()})
document.addEventListener('click',e=>{
 const toggle=$('#iconToggle'),box=$('#eventChoices')
 if(!toggle||!sheet.open)return
 const a=e.target.closest('[data-a]')?.dataset.a||''
 if(a.startsWith('setEmoji:')){
 const val=a.slice(9)
 toggle.form.elements.emoji.value=val
 box.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===a))
 refreshEventIcon()
 toggle.focus()
 }
 box.hidden=toggle.contains(e.target)?!box.hidden:true
 toggle.setAttribute('aria-expanded',String(!box.hidden))
})
document.querySelector('#sheet').addEventListener('cancel',e=>{
 if(!$('#eventChoices')||$('#eventChoices').hidden)return
 e.preventDefault();$('#iconToggle').click();$('#iconToggle').focus()
})
function videoGuide(first=false){
 const name=english?'tour-en':'tour-vi'
 const play=!matchMedia('(prefers-reduced-motion:reduce)').matches
 const chapters=[tr('Tạo lịch hẹn','Plan a date'),tr('Ghi nhanh','Quick note'),tr('Lưu sở thích','Save favourites'),tr('Căn ảnh','Frame a shot'),tr('Nhắc lịch','Reminders')]
 const labels=english?['Dates','Notes','Likes','Photo','Alerts']:['Lịch','Ghi chú','Sở thích','Chụp ảnh','Nhắc lịch']
 const symbols=['calendar-days','notebook-pen','heart','camera','bell']
 show(tr('Hướng dẫn sử dụng','Quick tour'),'<div class="guideBody"><video controls muted playsinline '+(play?'autoplay':'')+' preload="metadata" poster="'+name+'.webp" src="'+name+'.mp4" aria-label="'+chapters.join(', ')+'"></video><div class="jumpChapters" role="group" aria-label="'+tr('Các phần hướng dẫn','Tour chapters')+'">'+chapters.map((v,i)=>btn('jumpTo:'+i,icon(symbols[i],19)+'<span>'+labels[i]+'</span>','',v)).join('')+'</div>'+btn('close',first?tr('Bắt đầu','Get started'):tr('Xong','Done'),'primary wide')+'</div>','tourPlayer')
 const player=$('.guideBody video'),entries=Array.from(document.querySelectorAll('.jumpChapters button'))
 function update(){
 const which=Math.min(4,Math.floor(player.currentTime/4))
 entries.forEach((b,i)=>b.setAttribute('aria-pressed',i===which))
 }
 // Some static hosts serve the MP4 without byte-range support.
 let localVideo,pending,closed=false
 const controller=new AbortController()
 async function jump(to){
  if(!localVideo&&(!player.seekable.length||player.seekable.end(player.seekable.length-1)<to)){
   try{
    pending??=fetch(name+'.mp4',{signal:controller.signal}).then(async res=>{
     if(!res.ok)throw Error()
     const data=await res.blob()
     if(closed)return
     localVideo=URL.createObjectURL(data)
     player.src=localVideo
    })
    await pending
   }catch{pending=null}
  }
  if(closed)return
  player.currentTime=to
  player.play().catch(()=>{})
  update()
 }
 entries.forEach((b,i)=>b.onclick=()=>jump(i*4))
 player.ontimeupdate=update;update()
 sheet.addEventListener('close',()=>{closed=true;controller.abort();player.pause();if(localVideo)URL.revokeObjectURL(localVideo);if(first)celebrate()},{once:true})
}
document.addEventListener('click',e=>{if(e.target.closest('[data-a=videoGuide]'))videoGuide()})
