const english=localStorage.getItem('thuong-lang')==='en'
document.documentElement.lang=english?'en':'vi'
function switchLang(){localStorage.setItem('thuong-lang',english?'vi':'en');location.reload()}
const loginDemo=!!document.querySelector('.welcome')
if(loginDemo){
 const lang=document.querySelector('.langSwitch')
 lang.textContent=english?'Tiếng Việt':'English'
 lang.onclick=switchLang
 if(english){
 document.title='Sign-in demo · Thương'
 document.querySelector('.trial').textContent='Sign-in demo'
 document.querySelector('.lab').textContent='Demo account only. No real email, linked accounts or changes to your notebook.'
 }
}else if(english){
 document.title='Thương · Our notebook'
 let demo=document.querySelector('.demoInfo')
 if(demo){
 demo.innerHTML='Free · Local only <a href="dang-nhap.html">Try sign-in</a><a href="#feedback" data-a="feedback">Feedback</a>'
 document.querySelector('.policyLinks').innerHTML='<b>Thương · Free preview</b><span>Stored locally in your browser. Use sample data.</span><div><a href="quyen-rieng-tu.html">Privacy (VI)</a><a href="dieu-khoan.html">Terms (VI)</a><a href="lien-he.html">Contact</a><a href="thu-tuc.html">Compliance (VI)</a></div>'
 }
}
const sourceFiles=loginDemo?[english?'signin-en':'signin']:english?['english','appearance']:['dates','app','actions','calendar','plus','camera','online','appearance']
if(!loginDemo){sourceFiles.unshift('weekly','stories','cover','setup','features','mail-config','mail','calendar-file');sourceFiles.push('welcome','begin')}
for(let name of sourceFiles){
 let script=document.createElement('script');script.async=false;script.src=name+'.js';document.head.append(script)
}

