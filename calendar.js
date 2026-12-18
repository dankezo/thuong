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
 return {num,estimate,tone,text:'Kỳ kinh · ngày '+num+(estimate?' (ước tính)':' (đã ghi)')}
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
 return db.cycle?'<div class="cycleLegend"><span><i></i>Đã ghi</span><span><i></i>Ước tính</span>'+link('edit:cycle','Chi tiết chu kỳ')+'</div>':''
}
function dayInfo(day,hover=false){
 const events=occurrences(db,day,day).filter(e=>e.kind!=='cycle'),period=periodOn(day)
 const rows=events.map(e=>{
 const [i,t,color]=kinds[e.kind]
 let html='<span class="square '+color+'">'+icon(e.type==='note'?'notebook-pen':i,20)+'</span><span class="info"><b>'+h(e.title)+'</b>'+(e.note?'<small>'+h(e.note)+'</small>':'')+'</span>'
 return hover?'<div class="peekRow">'+html+'</div>':btn('edit:'+e.id,html,'peekRow')
 }).join('')
 return '<div class="dayDetails">'+(period?btn('edit:cycle',icon('droplet',17)+period.text,'periodText'):'')+rows+(!events.length&&!period?'<p class="freeDay">Ngày này chưa có lịch hẹn hay ghi chú.</p>':'')+'</div>'
}
function daySheet(day){
 selected=day;month=day.slice(0,7)
 show(fmt(day),dayInfo(day)+'<div class="dayActions">'+btn('addHere',icon('calendar-plus',18)+'Sự kiện','primary')+btn('dateNote',icon('notebook-pen',18)+'Ghi chú','soft')+'</div>'+btn('expandHere','Xem cả tháng','link wide'),'detailSheet')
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
