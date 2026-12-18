const site='https://dankezo.github.io/thuong/'
function openApp(){chrome.tabs.create({url:site})}
chrome.action.onClicked.addListener(openApp)
chrome.notifications.onClicked.addListener(openApp)
function timer(){chrome.alarms.create('thuong',{periodInMinutes:5})}
chrome.runtime.onInstalled.addListener(timer)
chrome.runtime.onStartup.addListener(()=>{timer();tick()})
chrome.alarms.onAlarm.addListener(tick)
chrome.runtime.onMessage.addListener((plan,sender,reply)=>{
 if(!sender.url?.startsWith(site)||plan.source!=='thuong-plan'||!Array.isArray(plan.entries)||!/^\d\d:\d\d$/.test(plan.at))return
 const entries=plan.entries.filter(x=>typeof x.key==='string'&&typeof x.text==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.day)).map(x=>({key:x.key.slice(0,90),text:x.text.slice(0,150),day:x.day}))
 chrome.storage.local.set({entries,at:plan.at}).then(tick).then(()=>reply('ok'))
 return true
})
async function tick(){
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
 const {entries=[],at='08:00',sent=[]}=await chrome.storage.local.get(['entries','at','sent'])
 const due=entries.filter(x=>x.day===today&&!sent.includes(x.key))
 if(!due.length||now.toTimeString().slice(0,5)<at)return
 await chrome.notifications.create('thuong-'+today,{type:'basic',title:'Thương · Hôm nay',message:due.map(e=>e.text).join('\n'),iconUrl:'icon128.png'})
 await chrome.storage.local.set({sent:[...sent,...due.map(e=>e.key)].slice(-500)})
}
