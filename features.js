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
 show(tr('Hướng dẫn sử dụng','Quick tour'),'<div class="guideBody"><video controls muted playsinline '+(play?'autoplay':'')+' preload="metadata" poster="'+name+'.webp" src="'+name+'.mp4" aria-label="'+chapters.join(', ')+'"></video><div class="jumpChapters">'+chapters.map((v,i)=>btn('jumpTo:'+i,v)).join('')+'</div>'+btn('close',first?tr('Bắt đầu','Get started'):tr('Xong','Done'),'primary wide')+'</div>','tourPlayer')
 const player=$('.guideBody video'),entries=Array.from(document.querySelectorAll('.jumpChapters button'))
 function update(){
 const which=Math.min(4,Math.floor(player.currentTime/4))
 entries.forEach((b,i)=>b.setAttribute('aria-pressed',i===which))
 }
 entries.forEach((b,i)=>b.onclick=()=>{player.currentTime=i*4;player.play().catch(()=>{});update()})
 player.ontimeupdate=update;update()
 sheet.addEventListener('close',()=>{player.pause();if(first)celebrate()},{once:true})
}
document.addEventListener('click',e=>{if(e.target.closest('[data-a=videoGuide]'))videoGuide()})




