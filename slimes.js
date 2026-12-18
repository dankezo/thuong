// Coordinates in the original sky.webp illustration, independent of its CSS crop.
(()=>{
const photo=new Image(),motion=matchMedia('(prefers-reduced-motion: reduce)')
const vertex=`attribute vec2 a; varying vec2 uv;
void main(){uv=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}`
const shader=`precision highp float;
varying vec2 uv;
uniform sampler2D sky;
uniform vec4 box,blue,pink;
uniform vec2 beats;
uniform float t,blink,smile;
const vec2 size=vec2(2172.,724.);
float soft(vec2 p,vec2 radius){vec2 q=p/radius;return 1.-smoothstep(.36,1.,dot(q,q));}
float bell(vec2 v){return exp(-dot(v,v));}
vec3 art(vec2 p){return texture2D(sky,p/size).rgb;}
vec2 body(vec2 p,vec2 c,vec4 touch,float breath,float side,float together){
 vec2 d=p-c;
 float b=breath+touch.z*1.65;
 vec2 lean=vec2(side*(6.*together+3.8*breath)+touch.z*clamp((c.x-touch.x)*.14,-21.,21.),-8.*b+4.*together);
 vec2 squash=vec2(-.025,.038)*b*d;
 float tilt=.035*breath+side*.044*together+touch.z*(touch.x-c.x)*.0006;
 vec2 offset=lean+squash+tilt*vec2(-d.y,d.x);
 vec2 r=p-touch.xy;
 float fall=bell(r/110.);
 offset+=touch.z*fall*(r*.49+vec2(0.,-31.));
 return offset;
}
vec3 eye(vec3 col,vec2 p,vec2 center,vec2 radius,float tilt,float close){
 vec2 q=(p-center)/radius;
 q.y+=tilt*q.x;
 if(close<.001||abs(q.x)>1.24||abs(q.y)>1.47)return col;
 float curve=.49*q.x*q.x-.12;
 float y=(q.y-close*curve)/max(.04,1.-close);
 vec3 compressed=art(center+vec2(q.x,clamp(y,-1.19,1.19)-q.x*tilt)*radius);
 vec3 top=art(center+vec2(q.x*.84,-1.22-q.x*.84*tilt)*radius);
 vec3 bottom=art(center+vec2(q.x*.67,1.20-q.x*.67*tilt)*radius);
 vec3 fill=mix(top,bottom,smoothstep(-.95,1.05,q.y));
 float k=1.-smoothstep(1.,1.19,length(vec2(q.x,y)));
 vec3 lid=mix(fill,compressed,k);
 float line=(1.-smoothstep(.08,.19,abs(q.y-curve)))*(1.-smoothstep(.75,.97,abs(q.x)));
 lid=mix(lid,vec3(.115,.17,.32),line*smoothstep(.74,.97,close));
 return mix(col,lid,(1.-smoothstep(1.00,1.23,abs(q.x)))*(1.-smoothstep(.96,1.2,abs(q.y))));
}
void main(){
 vec2 p=box.xy+box.zw*uv;
 vec2 l=p-vec2(1350.,420.),r=p-vec2(1767.,460.);
 float meet=.5+.5*sin(1.01*t-.9);
 float join=meet*meet*meet+min(1.,blue.w+pink.w)*.72;
 float a=sin(2.17*t)*.55+sin(1.09*t)*.46+.16*pink.z;
 float b=sin(2.17*t-.89)*.55+sin(1.09*t-.64)*.46+.16*blue.z;
 float split=smoothstep(-44.,47.,p.x-1615.+(p.y-300.)*.31);
 float left=soft(l,vec2(404.,367.))*(1.-split);
 float right=soft(r,vec2(302.,296.))*split;
 float feet=1.-smoothstep(536.,659.,p.y);
 float heart=soft(p-vec2(1667.,133.),vec2(169.,158.))*(1.-smoothstep(224.,258.,p.y));
 float beat=.035*sin(2.2*t)+.061*(blue.w+pink.w);
 vec2 shift=(body(p,vec2(1350.,415.),blue,a,1.,join)*left+body(p,vec2(1760.,445.),pink,b,-1.,join)*right)*feet;
 shift=mix(shift,vec2(4.*sin(t),-7.*sin(1.7*t)-beats.x*17.)+beat*(p-vec2(1667.,133.)),heart);
 shift.y+=soft(p-vec2(1198.,96.),vec2(89.,81.))*8.*sin(1.4*t);
 shift.y+=soft(p-vec2(1900.,202.),vec2(64.,65.))*9.*sin(1.38*t+2.);
 vec2 q=p-shift;
 // The two hands meet along the same seam.
 q+=vec2(-5.,-5.)*(join+a*.38)*soft(q-vec2(1500.,475.),vec2(125.,87.));
 q+=vec2(4.,-4.)*(join+b*.38)*soft(q-vec2(1645.,510.),vec2(105.,70.));
 vec2 face=q-vec2(1490.,317.);
 q-=vec2(2.6+4.1*join,3.7*join-2.*a)*soft(face,vec2(170.,101.));
 q+=vec2(4.*join,4.*b+3.*pink.w)*soft(q-vec2(1700.,380.),vec2(155.,96.));
 vec2 mouth=q-vec2(1495.,328.);
 q-=mouth*vec2(.1,.19)*(smile+blue.w)*soft(mouth,vec2(57.,42.));
 mouth=q-vec2(1687.,402.);
 q-=mouth*vec2(.11,.20)*(.45+.46*b+pink.w)*soft(mouth,vec2(52.,39.));
 vec3 col=art(q);
 col=eye(col,q,vec2(1406.,307.),vec2(30.,29.),.14,blink);
 col=eye(col,q,vec2(1552.,275.),vec2(22.,26.),.16,blink);
 float blush=bell((q-vec2(1362.,354.))/vec2(59.,36.))*(join*.15+.29*blue.w)+bell((q-vec2(1797.,438.))/vec2(56.,39.))*(join*.15+.34*pink.w);
 col=mix(col,vec3(1.,.39,.55),blush*(1.-smoothstep(.89,.99,col.g)));
 vec2 shine=(q-vec2(1417.+2.*a,292.+3.*a))/6.;
 col+=vec3(.45,.59,.71)*bell(shine)*(1.-blink)*(.62+.32*sin(t*3.));
 vec2 tap=mix(blue.xy,pink.xy,split);
 float ring=length(p-tap);
 col+=vec3(.09,.13,.15)*mix(blue.w,pink.w,split)*bell((p-tap)/95.)*(.7+.35*cos(ring*.055-6.*t));
 gl_FragColor=vec4(col,1.);
}`
function start(node){
 const canvas=document.createElement('canvas')
 canvas.className='slimeScene'
 canvas.setAttribute('aria-hidden','true')
 const gl=canvas.getContext('webgl',{alpha:false,depth:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'low-power'})
 const hero=node.closest('.sky')||node
 let visible=false,frame=0,last=0,hit=[[-500,-500,-100],[-500,-500,-100]],box=[],ready=false
 let program,u={}
 function setup(){
  if(!gl)return
  program=gl.createProgram()
  for(let [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,shader]]){
   const s=gl.createShader(type)
   gl.shaderSource(s,code);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return}
   gl.attachShader(program,s);gl.deleteShader(s)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const a=gl.getAttribLocation(program,'a')
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo)
  for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  for(let name of ['t','box','blue','pink','blink','smile','beats'])u[name]=gl.getUniformLocation(program,name)
  ready=true
 }
 function size(){
  const style=getComputedStyle(node),w=node.clientWidth,h=node.clientHeight
  if(!w||!h)return
  const [sx,sy]=style.backgroundSize.split(' ')
  const measure=(val,len)=>val?.endsWith('%')?parseFloat(val)*len/100:parseFloat(val)
  let bw=measure(sx,w),bh=measure(sy,h)
  if(sx==='cover')bw=Math.max(w,h*3)
  if(!bw)bw=bh*3
  if(!bh)bh=bw/3
  const x=measure(style.backgroundPositionX,bw-w),y=measure(style.backgroundPositionY,bh-h)
  box=[2172*x/bw,724*y/bh,2172*w/bw,724*h/bh]
  const d=Math.min(devicePixelRatio,2.6,Math.sqrt(1050000/(w*h)))
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  if(ready)gl.viewport(0,0,canvas.width,canvas.height)
  last=-100;wake()
 }
 function wake(){if(visible&&!frame&&!document.hidden&&!motion.matches&&ready)frame=requestAnimationFrame(draw)}
 function draw(ms){
  frame=0
  if(!visible||document.hidden||motion.matches||!ready)return
  const now=ms/1000
  let live=hit.map(([x,y,s])=>{
   let age=now-s
   return [x,y,Math.sin(age*19)*Math.exp(-age*3.25)*1.29,Math.min(1,age*8)*Math.exp(-Math.max(0,age-.42)*4.5)]
  })
  const active=live.some(v=>v[3]>.015)
  if(ms-last>=(active?15:32)){
   last=ms
   const blink=(x,w)=>Math.exp(-((x/w)**2))
   let phase=(now+1.25)%9.3
   let closed=Math.max(blink(phase-2.9,.086),blink(phase-6.34,.098),blink(phase-6.64,.068)*.83,live[0][3],blink(now-hit[1][2]-.46,.123))
   gl.uniform1f(u.t,now);gl.uniform1f(u.blink,closed);gl.uniform1f(u.smile,.46+.44*Math.sin(now*2.2))
   gl.uniform4fv(u.box,box);gl.uniform4fv(u.blue,live[0]);gl.uniform4fv(u.pink,live[1]);gl.uniform2f(u.beats,Math.max(live[0][3],live[1][3]),0)
   gl.drawArrays(gl.TRIANGLES,0,3)
   canvas.hidden=false
  }
  wake()
 }
 function press(e){
  if(!box.length||motion.matches||e.target.closest('button,a,input')||node.querySelector('.coverPhoto')||e.button>0)return
  const r=node.getBoundingClientRect(),x=box[0]+box[2]*(e.clientX-r.left)/r.width,y=box[1]+box[3]*(e.clientY-r.top)/r.height
  const isBlue=((x-1354)/302)**2+((y-438)/300)**2<=1.03
  const isPink=((x-1763)/225)**2+((y-467)/225)**2<=1.05
  const isHeart=((x-1664)/119)**2+((y-138)/97)**2<=1
  if(!(isBlue||isPink||isHeart)||y>640)return
  const id=isPink&&(!isBlue||x>1615-(y-300)*.31)?1:0
  const now=performance.now()/1000
  if(isHeart){hit[0]=[1480,306,now];hit[1]=[1710,372,now]}
  else hit[id]=[x,y,now]
  if(!ready){
   node.animate([{backgroundPositionY:getComputedStyle(node).backgroundPositionY},{backgroundPositionY:'calc(50% + 5px)'},{backgroundPositionY:'calc(50% - 2px)'},{backgroundPositionY:getComputedStyle(node).backgroundPositionY}],{duration:450})
  }
  const bounds=hero.getBoundingClientRect()
  for(let i=0;i<4;i++){
   const s=document.createElement('i')
   s.className='heartPop';s.textContent=i===0?'♥':'✦'
   s.style.cssText='left:'+(e.clientX-bounds.left)+'px;top:'+(e.clientY-bounds.top)+'px;color:'+(i===0?(id?'#ff649f':'#50caff'):'#fff')+';font-size:'+(i?10+i:23)+'px'
   hero.append(s)
   const dx=[0,-23,18,30][i],dy=[-59,-34,-47,-20][i]
   const anim=s.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.15)'},{opacity:1,offset:.26},{opacity:.95,offset:.56},{opacity:0,transform:'translate(calc(-50% + '+dx+'px),'+dy+'px) scale(1.15) rotate('+(dx||-12)+'deg)'}],{duration:740+45*i,easing:'cubic-bezier(.17,.62,.37,1)'})
   anim.onfinish=()=>s.remove()
  }
  wake()
 }
 setup();canvas.hidden=true
 if(ready)node.prepend(canvas)
 function refresh(){canvas.hidden=true;size()}
 canvas.onwebglcontextlost=e=>{e.preventDefault();ready=false;canvas.hidden=true}
 canvas.onwebglcontextrestored=()=>{setup();refresh()}
 hero.addEventListener('pointerdown',press,{passive:true})
 const resize=new ResizeObserver(size),observer=new IntersectionObserver(([v])=>{visible=v.isIntersecting;wake()})
 resize.observe(node);observer.observe(node)
 motion.addEventListener('change',refresh);document.addEventListener('visibilitychange',wake)
 size()
 return ()=>{
  cancelAnimationFrame(frame);observer.disconnect();resize.disconnect()
  motion.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',wake)
  hero.removeEventListener('pointerdown',press);canvas.remove()
  canvas.onwebglcontextlost=null;canvas.onwebglcontextrestored=null
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
 }
}
const scenes=new Map()
function mount(){
 const nodes=[...document.querySelectorAll('.hero:not(:has(.coverPhoto)),.tourArt,.sky .air')]
 for(const [node,end] of scenes)if(!nodes.includes(node)){end();scenes.delete(node)}
 for(const node of nodes)if(!scenes.has(node))scenes.set(node,start(node))
}
photo.onload=()=>{mount();new MutationObserver(mount).observe(document.body,{childList:true,subtree:true})}
photo.src='sky.webp'
})()

