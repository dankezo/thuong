const exampleLabels={"New Year’s Day":"Tết Dương lịch","Valentine’s Day":"Lễ Tình nhân","International Women’s Day":"Quốc tế Phụ nữ","International Day of Happiness":"Quốc tế Hạnh phúc","Labour Day":"Quốc tế Lao động","Children’s Day":"Quốc tế Thiếu nhi","Friendship Day":"Quốc tế Tình bạn","Vietnamese Women’s Day":"Ngày Phụ nữ Việt Nam","International Men’s Day":"Quốc tế Nam giới","Christmas":"Giáng sinh","Less ice, 30% sugar, extra oat milk":"Ít đá, 30% đường, thêm sữa yến mạch","Instax Mini camera":"Máy ảnh Instax Mini","Pastel blue, remember extra film":"Màu xanh pastel, nhớ mua thêm phim","2,100,000 VND":"2.100.000 đ","She loves burrata pizza. Book a window table":"Thích pizza phô mai burrata, đặt bàn sát cửa sổ","8 Thu Khoa Huan, District 1, HCMC":"8 Thủ Khoa Huân, Quận 1, TP.HCM","Spring onions":"Hành lá","Ask the restaurant when ordering pho":"Nhớ dặn quán khi gọi phở","White tulips":"Hoa tulip trắng","Small bouquet in brown paper":"Thích bó nhỏ, gói giấy nâu","Tabby cats":"Mèo mướp","Visit a cat café this weekend":"Muốn đi cà phê mèo vào cuối tuần","Strong perfume":"Mùi nước hoa nồng","Light green tea scents":"Ưu tiên mùi trà xanh nhẹ","Egg coffee":"Cà phê trứng","Try it on a rainy day":"Thử vào hôm trời mưa","Giang Café, Hanoi":"Cà phê Giảng, Hà Nội","Wireless earbuds":"Tai nghe không dây","Small, with noise cancellation":"Chọn loại nhỏ, có chống ồn","Aunt Mai":"Cô Mai","Loves lotus tea":"Thích trà sen","Best friend since high school":"Bạn thân từ cấp ba","Weekend date":"Hẹn hò cuối tuần","Book ahead, pick her up at 18:30":"Đặt chỗ trước, đón em lúc 18:30","An’s birthday":"Sinh nhật An","Order strawberry cake and flowers":"Đặt bánh kem dâu và chuẩn bị hoa","Anniversary of our first meeting":"Kỷ niệm lần đầu gặp","Revisit the old café":"Cùng trở lại quán cà phê cũ"}
const pad=n=>String(n).padStart(2,'0'), iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
let today=iso(new Date())
const dateObj=s=>new Date(s+'T12:00:00'), add=(s,n)=>{let d=dateObj(s); d.setDate(d.getDate()+n);return iso(d)}
const diff=(a,b)=>Math.round((dateObj(a)-dateObj(b))/86400000)
const fmt=s=>s.split('-').reverse().join('/'), uid=()=>crypto.randomUUID()
const holidays=[['01-01','Tết Dương lịch'],['02-14','Lễ Tình nhân'],['03-08','Quốc tế Phụ nữ'],['03-20','Quốc tế Hạnh phúc'],['05-01','Quốc tế Lao động'],['06-01','Quốc tế Thiếu nhi'],['07-30','Quốc tế Tình bạn'],['10-20','Ngày Phụ nữ Việt Nam'],['11-19','Quốc tế Nam giới'],['12-25','Giáng sinh']]
function fresh(){
const start=add(today,-428)
let data={me:'Minh',her:'An',start,ann:true,cycle:null,notify:false,at:'08:00',items:[],seen:''}
function sample(type,title,note,other={}){
 data.items.push({id:uid(),type,title,note,sample:true,...other})
}
sample('like','Matcha latte','Ít đá, 30% đường, thêm sữa yến mạch.')
sample('gift','Máy ảnh Instax Mini','Màu xanh pastel, nhớ mua thêm phim.',{price:'2.100.000 đ'})
sample('place','Pizza 4P’s','Thích pizza phô mai burrata, đặt bàn sát cửa sổ.',{address:'8 Thủ Khoa Huân, Quận 1, TP.HCM'})
sample('hate','Hành lá','Nhớ dặn quán khi gọi phở.')
sample('like','Hoa tulip trắng','Thích bó nhỏ, gói giấy nâu.')
sample('like','Mèo mướp','Muốn đi cà phê mèo vào cuối tuần.')
sample('hate','Mùi nước hoa nồng','Ưu tiên mùi trà xanh nhẹ.')
sample('place','Cà phê trứng','Thử vào hôm trời mưa.',{address:'Cà phê Giảng, Hà Nội'})
sample('gift','Tai nghe không dây','Chọn loại nhỏ, có chống ồn.')
sample('person','Cô Mai','Thích trà sen.',{relation:'Gia đình',year:'1975'})
sample('person','Linh','Bạn thân từ cấp ba.',{relation:'Bạn bè',year:'2001'})
sample('event','Hẹn hò cuối tuần','Đặt chỗ trước, đón em lúc 18:30.',{date:add(today,2),repeat:'none',kind:'date',lead:1})
sample('event','Sinh nhật An','Đặt bánh kem dâu và chuẩn bị hoa.',{date:add(today,5),repeat:'year',kind:'cake',lead:3})
sample('event','Kỷ niệm lần đầu gặp','Cùng trở lại quán cà phê cũ.',{date:add(today,12),repeat:'year',kind:'love',lead:1})
data.items.push(...holidays.map(([md,title])=>({id:uid(),type:'event',kind:'holiday',title,date:today.slice(0,4)+'-'+md,repeat:'year',lead:1})))
return data
}
// Translate only bundled examples and default holidays for display.
function localizedEntry(item){
 if(!item.sample&&item.kind!=='holiday')return item
 let copy={...item}
 for(let key of ['title','note','price','address']){
 let term=item[key]
 if(!term)continue
 let hasPeriod=term.endsWith('.'),s=hasPeriod?term.slice(0,-1):term
 if(Object.hasOwn(exampleLabels,s))copy[key]=exampleLabels[s]+(hasPeriod?'.':'')
 }
 return copy
}
function allEvents(db){
 let list=db.items.filter(i=>i.type==='event'||i.type==='note'&&i.date)
 if(db.persona?.birth&&db.persona.birthday)list.push({id:'birth',type:'event',kind:'cake',date:db.persona.birth,title:'Sinh nhật '+db.her,lead:3,repeat:'year'})
 if(db.ann)list.push({id:'ann',type:'event',emoji:db.annEmoji,title:db.annTitle||'Kỷ niệm ngày yêu',date:db.start,repeat:'year',kind:'love',lead:db.annLead??1,note:db.annNote})
 if(db.cycle)list.push({...db.cycle,id:'cycle',type:'event',kind:'cycle',repeat:'period',title:db.cycle.title||'Kỳ kinh dự kiến'})
 return list.map(localizedEntry)
}
function occurrences(db,from,to){
 let list=[]
 for(const e of allEvents(db)){
 const put=day=>{if(day>=from&&day<=to&&day>=e.date)list.push({...e,day,left:diff(day,today)})}
 if(e.repeat==='period'){
  for(const log of (e.logs||[{date:e.date}]))if(log.date>=from&&log.date<=to)list.push({...e,day:log.date,title:'Bắt đầu kỳ kinh',left:diff(log.date,today),lead:-1})
  for(let d=add(e.date,Math.max(1,Math.ceil(diff(from,e.date)/e.interval))*e.interval);d<=to;d=add(d,e.interval))put(d)
 }else if(['month','year'].includes(e.repeat)){
  for(let y=+from.slice(0,4);y<=+to.slice(0,4);y++)for(let m=1;m<=12;m++){
   if(e.repeat==='year'&&m!==+e.date.slice(5,7))continue
   put(iso(new Date(y,m-1,Math.min(+e.date.slice(-2),new Date(y,m,0).getDate()),12)))
  }
 }else put(e.date)
 }
 return list.sort((a,b)=>a.day.localeCompare(b.day))
}
function reminders(db){
return occurrences(db,today,add(today,400)).filter(e=>!e.sample&&e.lead>=0).map(e=>({key:e.id+e.day,day:add(e.day,-e.lead),text:e.kind==='cycle'?'Có một lời nhắc riêng tư':e.title+' · '+fmt(e.day)})).filter(e=>e.day>=today&&diff(e.day,today)<=365).sort((a,b)=>a.day.localeCompare(b.day))
}
