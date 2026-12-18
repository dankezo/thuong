// Articulated pose guides in portrait coordinates
const armSets=[
 ['Thả lỏng',[93,152,97,194],[145,150,144,191]],
 ['Chạm tóc',[76,90,101,55],[155,147,132,165]],
 ['Chống hông',[78,142,109,157],[160,142,131,157]],
 ['Vẫy tay',[80,112,75,69],[146,152,144,194]],
 ['Ôm vai',[93,144,140,108],[149,146,101,121]],
 ['Đón nắng',[77,76,116,47],[170,134,203,111]],
 ['Tạo trái tim',[76,69,119,29],[164,69,121,29]],
 ['Nắm tay trước',[99,148,122,182],[141,148,118,182]],
 ['Dang tay',[64,100,24,81],[178,98,216,76]],
 ['Tựa cằm',[85,122,113,83],[140,146,87,128]]
]
const legSets=[
 ['Đứng thẳng',[107,242,105,311],[134,242,138,311],0,0],
 ['Bước chéo',[115,238,143,309],[137,242,120,309],-7,4],
 ['Co chân',[100,243,102,310],[162,232,196,282],7,-5],
 ['Sải bước',[88,239,58,303],[139,242,177,310],-5,0],
 ['Ngồi ghế',[80,184,78,255],[126,186,153,251],-6,36]
]
let pose=0,scale=1,dx=0,dy=0,mirror=1,stream,facing='environment',alpha=.86,groupNo=0,camToken=0
function figure(i){
 const [_,left,right]=armSets[i%10], [__,a,b,tilt,offset]=legSets[Math.floor(i/10)]
 const rot=tilt+[-2,4,1,-4,0,-4,0,3,1,5][i%10]
 const limb=(x,y,[j,k,l,m],w)=>`<path d="M${x} ${y} L${j} ${k} L${l} ${m}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
 return `<svg viewBox="0 0 240 340" aria-hidden="true"><g transform="translate(0 ${offset})">
 ${limb(108,173,a,20)}${limb(132,173,b,20)}
 <path d="M${a[2]-12} ${a[3]+4}h16M${b[2]-4} ${b[3]+4}h16" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>
 <g transform="rotate(${rot} 120 170)">
 <ellipse cx="120" cy="64" rx="20" ry="25" transform="rotate(${tilt*1.4} 120 64)"/>
 <path d="M112 80V92Q93 95 94 110L103 140Q88 169 102 183Q120 189 139 183Q152 169 137 140L146 110Q148 95 128 92V80Z"/>
 ${limb(100,105,left,13)}${limb(140,105,right,13)}</g></g></svg>`
}
function poseStrip(){
 return armSets.map(([name],i)=>btn('pose:'+(groupNo*10+i),figure(groupNo*10+i)+'<span>'+name+'</span>',pose===groupNo*10+i?'picked':'')).join('')
}
function displayFrame(){
 let guide=$('#guide');if(!guide)return
 guide.innerHTML=figure(pose)
 guide.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale*mirror+','+scale+')'
 guide.style.opacity=alpha
 $('#poseTitle').textContent=(pose+1)+'/50 · '+legSets[Math.floor(pose/10)][0]+' · '+armSets[pose%10][0]
}
async function openLens(){
 const video=$('#lens'),notice=$('#camNotice'),token=++camToken
 stream?.getTracks().forEach(t=>t.stop())
 try{
 const live=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1920}},audio:false})
 if(token!==camToken||!video.isConnected){live.getTracks().forEach(t=>t.stop());return}
 stream=live;video.srcObject=live;await video.play();notice.hidden=true
 }catch{notice.hidden=false;notice.textContent='Chưa mở được camera. Cho phép camera trong trình duyệt hoặc thử khung với ảnh có sẵn.'}
}
function camera(){
 show('Khung chụp ảnh',`<div class="studio"><div id="frame"><video id="lens" playsinline muted autoplay></video><img id="photoBase" hidden alt=""><div id="guide"></div><div id="thirds" hidden></div><span id="camNotice">Đang mở camera…</span></div>
 <div class="tools"><div class="buttons">${ico('flip','switch-camera','Đổi camera')}${ico('mirror','flip-horizontal','Lật dáng')}${btn('shoot',icon('aperture',31),'primary','Chụp ảnh')}${ico('grid','grid-3x3','Bật tắt lưới')}${ico('photo','image','Chọn ảnh')}</div>
 <input type="file" id="photofile" accept="image/*" hidden>
 <b id="poseTitle"></b>
 <select id="poseGroup" aria-label="Nhóm dáng">${legSets.map((s,i)=>'<option value="'+i+'" '+(i===groupNo?'selected':'')+'>'+s[0]+'</option>').join('')}</select>
 <div id="poses">${poseStrip()}</div><div class="two"><label>Cỡ khung<input type="range" min="45" max="210" value="${scale*100}" id="sizePose"></label><label>Độ rõ<input type="range" min="10" max="100" value="${alpha*100}" id="fadePose"></label></div>
 <small>Kéo dáng để căn người vào khung. Ảnh lưu không có đường hướng dẫn. Ảnh chỉ xử lý trên thiết bị.</small>${link('center','Đặt lại vị trí')}</div></div>`,'studioSheet')
 dx=dy=0;displayFrame();openLens()
 let base=$('#photoBase'),frame=$('#frame'),start
 $('#poseGroup').onchange=e=>{groupNo=+e.target.value;pose=groupNo*10;$('#poses').innerHTML=poseStrip();$('#poses').scrollLeft=0;displayFrame()}
 $('#sizePose').oninput=e=>{scale=e.target.value/100;displayFrame()}
 $('#fadePose').oninput=e=>{alpha=e.target.value/100;displayFrame()}
 frame.onpointerdown=e=>{frame.setPointerCapture(e.pointerId);start=[e.clientX-dx,e.clientY-dy]}
 frame.onpointermove=e=>{if(!start)return;dx=e.clientX-start[0];dy=e.clientY-start[1];displayFrame()}
 frame.onpointerup=frame.onpointercancel=()=>start=null
 $('#photofile').onchange=e=>{
 const f=e.target.files[0];if(!f)return
 const url=URL.createObjectURL(f)
 base.onload=()=>{URL.revokeObjectURL(url);base.hidden=false;$('#camNotice').hidden=true;stream?.getTracks().forEach(t=>t.stop())}
 base.src=url
 }
 window.releaseCamera=()=>{camToken++;stream?.getTracks().forEach(t=>t.stop());window.releaseCamera=null}
}
function shoot(){
 const el=$('#photoBase').hidden?$('#lens'):$('#photoBase'),w=el.videoWidth||el.naturalWidth,H=el.videoHeight||el.naturalHeight
 if(!w||!H||el.tagName==="VIDEO"&&el.readyState<2)return toast('Hãy mở camera hoặc chọn ảnh trước')
 let canvas=document.createElement('canvas'),a=240/340
 canvas.width=Math.floor(Math.min(w,H*a));canvas.height=Math.floor(canvas.width/a)
 canvas.getContext('2d').drawImage(el,(w-canvas.width)/2,(H-canvas.height)/2,canvas.width,canvas.height,0,0,canvas.width,canvas.height)
 canvas.toBlob(blob=>{
 const url=URL.createObjectURL(blob)
 confirmBox.innerHTML='<img class="shot" src="'+url+'" alt="Ảnh vừa chụp"><div class="buttons">'+btn('cancel','Chụp lại','soft')+'<a download="Thuong-'+Date.now()+'.jpg" class="primary" href="'+url+'">Lưu ảnh</a></div>'
 confirmBox.showModal();confirmBox.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
 },'image/jpeg',.96)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 const [a,k]=el.dataset.a.split(':')
 if(a==='camera')return camera()
 if(!$('#frame'))return
 if(a==='pose'){pose=+k;$('#poses .picked')?.classList.remove('picked');el.classList.add('picked');displayFrame()}
 if(a==='mirror'){mirror*=-1;displayFrame()}
 if(a==='center'){dx=dy=0;scale=1;mirror=1;$('#sizePose').value=100;displayFrame()}
 if(a==='grid')$('#thirds').hidden=!$('#thirds').hidden
 if(a==='photo')$('#photofile').click()
 if(a==='flip'){if($('#photoBase').hidden)facing=facing==='environment'?'user':'environment';$('#photoBase').hidden=true;openLens()}
 if(a==='shoot')shoot()
})

