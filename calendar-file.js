// Import a private, one-year snapshot in a calendar app. No network request.
function calendarFile(){
 const head=tr('Nhắc bằng lịch điện thoại','Use your calendar')
 const jobs=mailJobs(db.at)
 const info=tr('Mỗi ngày có lịch sẽ có một lời nhắc riêng tư, không ghi tên hay nội dung. Mở tệp .ics bằng ứng dụng lịch, rồi bật thông báo trong lịch đó.','One private alert per day, without names or notes. Open the .ics file in your calendar app and enable alerts there.')
 const hint=tr('Lịch đã nhập không tự cập nhật. Khi thay đổi, hãy xóa bản cũ trước khi nhập lại. Ứng dụng lịch có thể đồng bộ với tài khoản của bạn.','Imports do not update automatically. Remove previous imports before importing again. Your calendar app may sync events to your account.')
 show(head,'<p>'+info+'</p><div class="mailPreview"><b>'+ (jobs.length?jobs.length+tr(' ngày có lời nhắc',' reminder days'):tr('Chưa có lời nhắc sắp tới','No upcoming reminders'))+'</b><small>'+ (jobs.length?tr('Gần nhất vào ','Next on ')+fmt(jobs[0][0])+' · '+h(db.at):tr('Chọn ngày và thời gian nhắc cho một sự kiện.','Add a reminder to a future event.'))+'</small></div><p class="hint">'+hint+'</p>'+(jobs.length?btn('saveCalendar',icon('download')+tr('Tải lịch .ics','Download .ics'),'primary wide'):'')+btn('remind',tr('Chỉnh giờ nhắc','Change reminder time'),'soft wide'))
 const save=$('[data-a=saveCalendar]')
 if(!save)return
 save.onclick=()=>{
  const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')
  const now=stamp(Date.now())
  const title=tr('Thương · Mở lịch hôm nay','Thương · Check today’s plans')
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Thương//Calendar 1.0//VI','CALSCALE:GREGORIAN','X-WR-CALNAME:Thương']
  for(const [day,ms] of jobs)lines.push('BEGIN:VEVENT','UID:thuong-'+day+'@thuong.webdp.live','DTSTAMP:'+now,'DTSTART:'+stamp(ms),'DTEND:'+stamp(ms+600000),'CLASS:PRIVATE','TRANSP:TRANSPARENT','SUMMARY:'+title,'URL:https://thuong.webdp.live/','BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:'+title,'END:VALARM','END:VEVENT')
  lines.push('END:VCALENDAR','')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}))
  a.download='Thuong-'+today+'.ics';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
}
document.addEventListener('click',e=>{if(e.target.closest('[data-a=calendarFile]'))calendarFile()})
