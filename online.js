const boardKey=KEY+'-board'
let posts=JSON.parse(localStorage.getItem(boardKey)||'null')||[
 {title:'Dạo quanh Hồ Gươm',address:'Hoàn Kiếm, Hà Nội',note:'Gợi ý mẫu · Đi bộ cuối chiều, mang theo máy ảnh.',id:uid(),vote:0,score:0,mine:1},
 {title:'Ngắm hoàng hôn ở bến Bạch Đằng',address:'Quận 1, TP.HCM',note:'Gợi ý mẫu · Hẹn nhau trước khi mặt trời lặn.',id:uid(),vote:0,score:0,mine:1}
]
const boardMsg='Chưa có địa điểm. Hãy thử thêm một nơi hẹn.'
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
const legalLinks='<div class="policyMenu"><a href="quyen-rieng-tu.html">Chính sách quyền riêng tư</a><a href="dieu-khoan.html">Điều khoản sử dụng</a><a href="lien-he.html">Liên hệ và báo lỗi</a><a href="thu-tuc.html">Thủ tục cần xem xét tại Việt Nam</a></div>'
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-a]')?.dataset.a
 if(a==='legal')show('Thông tin ứng dụng',legalLinks)
 if(a==='privacy')show('Dữ liệu trên thiết bị','<p>Bản trải nghiệm trên GitHub Pages dùng dữ liệu mẫu và lưu thay đổi tại trình duyệt. Không có đăng nhập hay đồng bộ. Tránh nhập thông tin thật, đặc biệt là dữ liệu sức khỏe và số điện thoại.</p>'+legalLinks+btn('export','Sao lưu sổ tay','soft wide')+btn('eraseLocal',icon('trash-2')+'Xóa dữ liệu trên máy','soft wide'))
 if(a==='eraseLocal')confirmAction('Xóa dữ liệu trên máy này?','Xóa sổ tay, bảng tin thử và tùy chọn. Ảnh đã tải, tệp sao lưu, lịch gửi email và dữ liệu trên máy khác vẫn còn. Ứng dụng sẽ mở lại với dữ liệu mẫu.',()=>{
 if(extensionHere)postSchedule([])
 for(const key of ['-pic-boy','-pic-girl','-welcome','-milestone'])localStorage.removeItem(KEY+key);sessionStorage.removeItem(bannerKey);forgetEmail();localStorage.removeItem(coverStorage());localStorage.removeItem(prefKey);sessionStorage.removeItem(prefKey);localStorage.removeItem(KEY);localStorage.removeItem(boardKey);sessionStorage.removeItem('thuong-login-lab-v1')
 setTimeout(()=>location.reload(),180)
 })
})

function boardPage(){
 return '<div class="bar"><p>Bảng tin mô phỏng · Bài viết và phiếu bầu chỉ lưu trên máy này.</p>'+finder('postFilter')+'</div><div id="postList" class="cards">'+postList('')+'</div>'
}
function postList(q){
return posts.filter(p=>matches(p,q)).map(p=>`<article class="entry post"><h2>${h(p.title)}</h2><small>${h(p.address)}</small><p>${h(p.note)}</p>${external(p)}<div class="buttons">${ico('up:'+p.id,'thumbs-up','Thích',p.vote===1?'soft':'')}${p.score}${ico('down:'+p.id,'thumbs-down','Không thích',p.vote===-1?'soft':'')}${ico('keep:'+p.id,'bookmark','Lưu vào Ăn chơi')}${p.mine?ico('post:'+p.id,'pencil','Chỉnh sửa'):''}</div></article>`).join('')||empty(q?'Không tìm thấy địa điểm':boardMsg)
}
function postEditor(id){
 const p=posts.find(p=>p.id===id)||{}
 form('Đề xuất ăn chơi','<p class="hint">Đề xuất thử chỉ lưu trên máy này. Không nhập thông tin riêng tư.</p>'+
 field('Tên địa điểm','title',p.title,'text','required maxlength="100"')+field('Địa chỉ','address',p.address,'text','maxlength="300"')+'<label>Vì sao đáng đi?<textarea maxlength="1200" name="note">'+h(p.note)+'</textarea></label>',
 o=>changePost('post',{...o,id}),id?()=>changePost('remove',{id}):null)
}
let geoTimer,geoController
function addressHelp(){
 let input=$('input[name=address]')
 if(!input)return
 input.autocomplete='off'
 input.parentElement.insertAdjacentHTML('afterend','<div class="geo"><label class="check"><input type="checkbox" id="geoOpt">Bật gợi ý địa chỉ trực tuyến</label><small>Khi bật, nội dung từ 3 ký tự được gửi tới Photon. Gợi ý qua <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a> · Photon</small><div id="suggest"></div></div>')
 const box=$('#suggest')
 $('#geoOpt').onchange=()=>input.dispatchEvent(new Event('input'))
 input.addEventListener('input',()=>{
 let q=input.value.trim();clearTimeout(geoTimer);geoController?.abort();box.innerHTML=''
 if(q.length<3)return
 const map='<a target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)+'">Tìm trên Google Maps</a>'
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
 if(a==='keep'){db.items.unshift({type:'place',id:uid(),title:p.title,note:p.note,address:p.address});commit('Đã lưu vào Ăn chơi')}
})
document.addEventListener('input',e=>{if(e.target.id==='postFilter')$('#postList').innerHTML=postList(e.target.value)})
render()

