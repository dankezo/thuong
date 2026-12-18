let pose=0,mirror=1,stream,facing='environment',alpha=.96,groupNo=0,camToken=0
const tr=(vi,en)=>document.documentElement.lang==='en'?en:vi
const range=(n,start)=>Array.from({length:n},(_,i)=>start+i)
function collections(){
 const full=range(50,0),trip=range(16,50),street=range(12,66),portrait=range(4,78),pairs=range(16,82)
 let ids=[66,51,84,78,13,59,75,40,92,50,68,21,80,85,64,67,31,61]
 let all=[...new Set([...ids,...trip,...street,...pairs,...portrait,...full])]
 return [[tr('Tất cả','All'),all],[tr('Phong cảnh','Scenery'),trip],[tr('Đường phố','Streets'),street],[tr('Ảnh đôi','Couples'),pairs],[tr('Cận cảnh','Close-ups'),portrait],[tr('Toàn thân','Full body'),full]]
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
 }catch{if(token!==camToken)return;notice.hidden=false;notice.textContent='Chưa mở được camera. Cho phép camera trong trình duyệt hoặc thử khung với ảnh có sẵn.'}
}
function shoot(){
 const el=$('#photoBase').hidden?$('#lens'):$('#photoBase'),w=el.videoWidth||el.naturalWidth,H=el.videoHeight||el.naturalHeight
 if(!w||!H||el.tagName==="VIDEO"&&el.readyState<2)return toast('Hãy mở camera hoặc chọn ảnh trước')
 let canvas=document.createElement('canvas'),a=.75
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

