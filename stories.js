const langText=t=>Array.isArray(t)?t[english?1:0]:t
const ideaById=id=>weekly.find(o=>o.id===id)
function ideaPicture(o){
 if(typeof o.art==='number')return '<img class="ideaPhoto" loading="lazy" alt="" src="poses/'+o.art+'.webp">'
 if(o.art==='gift')return '<span class="ideaPhoto giftArt"><img src="gift.png" alt=""></span>'
 if(o.art==='clay')return '<span class="ideaPhoto clayArt"><svg viewBox="0 0 100 80" aria-hidden="true"><ellipse cx="49" cy="69" rx="34" ry="5" fill="#b964403d"/><path d="M36 19Q44 30 29 39Q11 50 33 68Q49 73 65 68Q85 50 68 39Q51 29 60 19Z" fill="#cd674a"/><ellipse cx="48" cy="19" rx="14" ry="4" fill="#8b422d" stroke="#f39c6d" stroke-width="3"/><path d="M28 42Q49 49 70 42M26 56Q49 66 71 56" stroke="#ffcd98" fill="none" stroke-width="3"/><path d="M49 52q-10-7 0-4q10-3 0 4" fill="white"/><path d="M38 39Q24 48 32 58" stroke="#ffceb1" stroke-width="5" stroke-linecap="round" fill="none" opacity=".45"/></svg></span>'
 return '<span class="ideaPhoto gameArt" aria-hidden="true"><i>?</i><i>♥</i></span>'
}
function ideas(){
 return '<section class="ideas">'+heading('heart',tr('Gợi ý từ Danny','Danny’s picks'),'<div class="ideaArrows">'+ico('slide:-1','chevron-left',tr('Trước','Previous'))+ico('slide:1','chevron-right',tr('Tiếp','Next'))+'</div>')+'<div class="storyRow">'+weekly.map(o=>btn('story:'+o.id,ideaPicture(o)+'<span><small>'+h(langText(o.label))+'</small><b>'+h(langText(o.title))+'</b></span>','storyCard')).join('')+'</div></section>'
}
function story(o){
 let chart=o.chart
 let bars=chart?'<figure class="research">'+chart.values.map((v,i)=>'<div>'+h(langText(chart.labels[i]))+'<b>'+v.toLocaleString(english?'en':'vi')+' / '+chart.max+'</b></div><span><i style="width:'+100*v/chart.max+'%"></i></span>').join('')+'<figcaption>'+h(langText(chart.caption))+'</figcaption></figure>':''
 let links=(o.links||[]).filter(([,url])=>/^https:\/\//.test(url)).map(([title,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+h(url)+'">'+h(title)+' ↗</a>').join(' ')
 show(tr('Gợi ý từ Danny','Danny’s picks'),'<div class="story"><div class="storyIntro">'+ideaPicture(o)+'<div><small>'+h(langText(o.label))+'</small><h2>'+h(langText(o.title))+'</h2></div></div>'+o.body.map(t=>'<p>'+h(langText(t))+'</p>').join('')+bars+links+'<div class="buttons">'+btn('takeNote:'+o.id,icon('notebook-pen',18)+tr('Ghi chú','Note'),'soft')+btn('takeBook:'+o.id,icon('bookmark',18)+tr('Lưu vào sổ','Save to book'),'primary')+'</div></div>')
}
function useIdea(o,note){
 if(note)noteEditor()
 else edit(o.kind||'place')
 const form=$('#sheet form')
 form.elements.title.value=langText(o.title).slice(0,100)
 const url=o.links?.[0]?.[1]||''
 if(form.elements.url)form.elements.url.value=url
 if(form.elements.repeat)form.elements.repeat.value='none'
 form.elements.note.value=[...o.body.map(langText),note?url:''].filter(Boolean).join('\n\n')
}
document.addEventListener('click',e=>{
 const [a,id]=(e.target.closest('[data-a]')?.dataset.a||'').split(':')
 if(a==='slide')return $('.storyRow').scrollBy({left:+id*$('.storyCard').offsetWidth+10*Number(id),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 const o=ideaById(id);if(!o)return
 if(a==='story')story(o)
 if(a==='takeNote'||a==='takeBook')useIdea(o,a==='takeNote')
})
function celebrate(){
 const days=diff(today,db.start)
 if(days!==50&&(days<=0||days%100))return
 const key=KEY+'-milestone'
 const fire=()=>{
 if(localStorage.getItem(key)===today)return
 localStorage.setItem(key,today)
 const banner=document.createElement('div')
 banner.className='milestone'
 banner.setAttribute('role','status')
 banner.textContent='💙 '+days+tr(' ngày bên nhau!',' days together!')
 document.body.append(banner)
 setTimeout(()=>banner.remove(),3600)
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.className='fireworks';c.setAttribute('aria-hidden','true')
 const w=c.width=innerWidth,H=c.height=innerHeight
 document.body.append(c)
 const bursts=[[.23,.28,0],[.8,.24,.42],[.5,.37,.9],[.84,.42,1.4],[.13,.39,1.7]]
 const colors=['#ff89c1','#ffd34a','#4698ff','#30dec4','#aa87ff']
 const t0=performance.now()
 function draw(t){
 let s=(t-t0)/1000
 if(s>3.35){c.remove();return}
 ctx.clearRect(0,0,w,H)
 ctx.lineCap='round'
 bursts.forEach(([x,y,delay],j)=>{
 let age=s-delay;if(age<0||age>1.5)return
 ctx.strokeStyle=colors[j];ctx.lineWidth=3;ctx.globalAlpha=Math.min(1,(1.5-age)*1.2)
 if(age<.26){ctx.beginPath();let pt=H*y+200*(1-age/.26)**2;ctx.moveTo(w*x,pt);ctx.lineTo(w*x,pt+16);ctx.stroke();return}
 let a=age-.26
 for(let i=0;i<44;i++){
 let angle=i*2.4,r=Math.min(w*.30,171)*(.42+(i%5)*.15)
 let pos=u=>[w*x+Math.cos(angle)*r*(1-Math.exp(-3*u)),H*y+Math.sin(angle)*r*(1-Math.exp(-3*u))+74*u*u]
 ctx.strokeStyle=i%4?colors[j]:colors[(j+1)%5]
 ctx.beginPath();ctx.moveTo(...pos(Math.max(0,a-.045)));ctx.lineTo(...pos(a));ctx.stroke()
 }
 })
 requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
 }
 try{if(navigator.locks)navigator.locks.request(key,fire).catch(()=>{});else fire()}catch{}
}

