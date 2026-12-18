function coverStorage(){return KEY+'-cover'}
function readCover(){
 try{
 const data=JSON.parse(localStorage.getItem(coverStorage()))
 if(data&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(data.src)&&[data.w,data.h,data.zoom,data.x,data.y].every(Number.isFinite)&&data.w>0&&data.h>0)return data
 }catch{}
}
function coverMarkup(){
 let photo=readCover()
 return (photo?'<img class="coverPhoto" alt="">':'')+ico('cover','image',tr('Đổi ảnh bìa','Change cover'),'editCover')
}
function positionCover(pic,o){
 const box=pic.parentElement
 let width=box.clientWidth,height=box.clientHeight
 const factor=Math.max(width/o.w,height/o.h)*o.zoom,w=o.w*factor,H=o.h*factor
 Object.assign(pic.style,{width:w+'px',height:H+'px',left:(width-w)*o.x+'px',top:(height-H)*o.y+'px'})
 return [width-w,height-H]
}
let resizeHero
function updateCover(){
 resizeHero?.disconnect()
 const pic=$('.hero .coverPhoto'),o=readCover()
 if(!pic||!o)return
 pic.src=o.src
 const reposition=()=>positionCover(pic,o)
 reposition();resizeHero=new ResizeObserver(reposition);resizeHero.observe(pic.parentElement)
}
function editCover(){
 const hero=$('.hero'),ratio=hero?hero.clientWidth/hero.clientHeight:(innerWidth<=600?1.9:2.8)
 let o=readCover()
 show(tr('Ảnh bìa hai đứa','Our cover photo'),'<div class="editPhoto"><div class="cropBox"><img alt="" draggable="false"><div><b>'+h(db.me)+' &amp; '+h(db.her)+'</b><strong>'+diff(today,db.start)+'</strong>'+tr('ngày bên nhau','days together')+'</div></div><input type="file" accept="image/*" hidden id="coverFile"><div class="choicesBg">'+btn('chooseCover',icon('image',18)+tr('Chọn ảnh','Choose photo'))+btn('resetCrop',tr('Căn giữa','Centre'))+btn('resetCover',tr('Hai bé slime','Slimes'))+'</div><label>'+tr('Thu phóng','Zoom')+'<input type="range" id="zoomCover" min="1" max="4" step=".01" value="1"></label><small>'+tr('Kéo ảnh để căn khung. Ảnh bìa chỉ lưu trên trình duyệt này.','Drag to reframe. Your cover stays in this browser.')+'</small><div class="buttons">'+btn('close',tr('Hủy','Cancel'),'soft')+btn('saveCover',tr('Lưu ảnh bìa','Save cover'),'primary')+'</div></div>','coverEditor')
 const box=$('.cropBox'),img=box.querySelector('img'),root=$('.editPhoto'),zoom=$('#zoomCover'),input=$('#coverFile'),save=root.querySelector('[data-a=saveCover]')
 box.style.aspectRatio=ratio
 let space,drag
 function paint(){
 img.hidden=!o;zoom.disabled=!o;root.querySelector('[data-a=resetCrop]').disabled=!o;root.querySelector('[data-a=resetCover]').disabled=!o;box.classList.toggle('cropping',!!o)
 zoom.value=o?.zoom||1
 if(o){
 if(img.getAttribute('src')!==o.src)img.src=o.src
 space=positionCover(img,o)
 }
 }
 paint()
 const observer=new ResizeObserver(paint);observer.observe(box)
 sheet.addEventListener('close',()=>observer.disconnect(),{once:true})
 input.onchange=async()=>{
 let f=input.files[0];if(!f)return
 try{
 save.disabled=true
 const im=await createImageBitmap(f),factor=Math.min(1,1600/Math.max(im.width,im.height))
 const c=document.createElement('canvas')
 c.width=im.width*factor;c.height=im.height*factor;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close()
 o={src:c.toDataURL('image/jpeg',.84),w:c.width,h:c.height,zoom:1,x:.5,y:.5}
 paint()
 }catch{toast(tr('Không đọc được ảnh','Unable to load photo'))}
 finally{save.disabled=false}
 }
 zoom.oninput=()=>{if(o){o.zoom=+zoom.value;paint()}}
 box.onpointerdown=e=>{if(o){box.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,o.x,o.y]}}
 const clamp=x=>Math.max(0,Math.min(1,x))
 box.onpointermove=e=>{
 if(!drag||!o)return
 if(space[0]<-.01)o.x=clamp(drag[2]+(e.clientX-drag[0])/space[0])
 if(space[1]<-.01)o.y=clamp(drag[3]+(e.clientY-drag[1])/space[1])
 paint()
 }
 box.onpointerup=box.onpointercancel=box.onlostpointercapture=()=>drag=null
 root.onclick=e=>{
 const a=e.target.closest('[data-a]')?.dataset.a
 if(a==='chooseCover'){input.value='';input.click()}
 if(a==='resetCrop'&&o){o.zoom=1;o.x=o.y=.5;paint()}
 if(a==='resetCover'){o=null;paint()}
 if(a==='saveCover'){
 try{
 if(o)localStorage.setItem(coverStorage(),JSON.stringify(o));else localStorage.removeItem(coverStorage())
 }catch{return toast(tr('Thiếu chỗ lưu, thử ảnh nhỏ hơn','Not enough storage. Try a smaller photo.'))}
 sheet.close();render()
 }
 }
}
document.addEventListener('click',e=>{if(e.target.closest('[data-a=cover]'))editCover()})

