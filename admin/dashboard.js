import { rooms, today, addDays, nights, bookings } from '../js/stay.js'
import { load, save, resetExamples, pref, validate, activeOn, guest, roomFor, status, monthAfter } from './data.js'
import { icon, esc, tag, photo, money, date, month, fullDate } from './display.js'
import { overview, calendar, orders, results } from './views.js'

const $ = s => document.querySelector(s)
const modal = $('#modal')
const sample = $('#sample')
const view = $('#view')
const filter = { text:'', status:'Tất cả' }
const titles = {'tong-quan':'Hôm nay ở Nắng', 'lich-phong':'Lịch phòng', 'don-dat':'Đơn đặt phòng'}
let rows, page, toastTimeout
let now = today(), week = addDays(now,-1), selected = now
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML = icon(i.dataset.icon))
sample.checked = localStorage.getItem(pref) === 'true' || (localStorage.getItem(pref)===null && !bookings().length)

function refresh() {
  rows = load(sample.checked)
  page = Object.hasOwn(titles,location.hash.slice(1)) ? location.hash.slice(1) : 'tong-quan'
  const count = rooms.filter(r=>activeOn(rows,r.id,now)).length
  const notes = {
    'tong-quan': fullDate(now)+' · '+count+'/'+rooms.length+' phòng đã đặt',
    'lich-phong': 'Chọn ngày để xem từng phòng.',
    'don-dat': month(now)+' · Thống kê theo đêm lưu trú'
  }
  document.querySelectorAll('nav a').forEach(link=>{
    if(link.hash==='#'+page) link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  })
  $('#heading').textContent = titles[page]
  $('#summary').textContent = notes[page]
  document.title = titles[page]+' · Nắng Homestay'
  $('#mode').textContent = sample.checked ? 'Đang xem dữ liệu mẫu' : 'Đơn thử từ website trên trình duyệt này'
  $('#reset').hidden = !sample.checked
  if (page==='tong-quan') view.innerHTML = overview(rows,week)
  if (page==='lich-phong') view.innerHTML = calendar(rows,selected)
  if (page==='don-dat') {
    view.innerHTML = orders(rows,filter)
    $('#query').oninput = e=> { filter.text = e.target.value; $('#matches').innerHTML = results(rows,filter) }
    $('#state').onchange = e=> { filter.status = e.target.value; $('#matches').innerHTML = results(rows,filter) }
  }
}

function notify(text) {
  const toast = $('#toast')
  clearTimeout(toastTimeout)
  toast.textContent = text
  toast.classList.add('visible')
  toastTimeout = setTimeout(()=>toast.classList.remove('visible'),2700)
}
function dialog(title,content) {
  modal.innerHTML = `<div class="dialog-body"><button data-close class="circle" aria-label="Đóng">${icon('close')}</button>
    <h2 tabindex="-1" id="title">${title}</h2>${content}<p class="error" role="alert"></p></div>`
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
  $('#title').focus({preventScroll:true})
}
function apply(change, message) {
  try {
    save(sample.checked,change)
    if (!sample.checked) localStorage.setItem(pref,'false')
    modal.close()
    refresh()
    notify(message)
  } catch(e) { $('.error').textContent=e.message }
}
function detail(b) {
  const room = roomFor(b.room)
  const state = status(b,now)
  const end = state==='Chờ trả'
  const start = state==='Chờ nhận'
  const locked = state==='Đã trả'
  dialog('Chi tiết đơn',`
    <div class="detail-room ${room.id}">${photo(b.room)}<div><h3>${room.name}</h3>${tag(state)}</div></div>
    <dl>
      <dt>Khách</dt><dd>${esc(guest(b))} · ${b.guests} người</dd>
      <dt>Mã đơn</dt><dd>${b.code}</dd>
      <dt>Nhận phòng</dt><dd>${date(b.start)} · 14:00</dd>
      <dt>Trả phòng</dt><dd>${date(b.end)} · 12:00</dd>
      <dt>${nights(b.start,b.end)} đêm</dt><dd><strong>${money(b.total)}</strong></dd>
    </dl>
    ${start || end ? `<button class="primary full" id="done">${icon('check')} Khách đã ${start?'nhận':'trả'} phòng</button>`:''}
    ${locked ? '' : `<div class="row-actions"><button class="danger" id="remove">Hủy đơn</button>
      <button class="outline" id="edit">${icon('edit')} Chỉnh sửa</button></div>`}`)
  if (locked) return
  if (start || end) $('#done').onclick=()=>{
    if (start && rows.some(r=>r.room===b.room && r.end===now && !r.checkedOut)) {
      $('.error').textContent='Hãy xác nhận khách trước đã trả phòng.'
      return
    }
    apply({code:b.code, [start?'checkedIn':'checkedOut']:true}, start?'Đã nhận phòng':'Đã trả phòng')
  }
  $('#edit').onclick = ()=>edit(b)
  $('#remove').onclick = ()=>{
    dialog('Hủy đơn này?',`<p>${esc(guest(b))} · ${room.name}</p><p>${date(b.start)} – ${date(b.end)}</p>
      <div class="row-actions"><button class="outline" id="keep">Quay lại</button><button class="primary" id="confirm">Xác nhận hủy</button></div>`)
    $('#keep').onclick=()=>detail(b)
    $('#confirm').onclick=()=>apply({code:b.code,remove:true},'Đã hủy đơn')
  }
}

function edit(original, roomId, day) {
  let start = original?.start || day || now
  if (start<now && !original) start = now
  const room = original?.room || roomId || rooms.find(r=>!activeOn(rows,r.id,start))?.id || rooms[0].id
  const ongoing = original && (start<now || original.checkedIn)
  dialog(original?'Sửa đơn':'Thêm đơn',`<form id="editor" autocomplete="off">
    <label>Tên gợi nhớ<input name="alias" maxlength="42" placeholder="Khách lẻ" value="${esc(original?.alias||'')}"></label>
    <div class="duo"><label>Phòng<select name="room" ${ongoing?'disabled':''}>
      ${rooms.map(r=>`<option value="${r.id}" ${r.id===room?'selected':''}>${r.name}</option>`).join('')}
    </select></label><label>Số khách<select name="guests"></select></label></div>
    <div class="duo">
      <label>Nhận phòng<input name="start" type="date" min="${ongoing?start:now}" required value="${start}" ${ongoing?'disabled':''}></label>
      <label>Trả phòng<input name="end" type="date" required value="${original?.end||addDays(start,1)}"></label>
    </div>
    <div class="total"></div>
    <div class="row-actions"><button class="outline" type="button" id="back">Quay lại</button>
      <button type="submit" class="primary">${original?'Lưu thay đổi':'Tạo đơn'}</button></div>
  </form>`)
  const form = $('#editor'), f=form.elements
  const changeGuests = () => {
    const count = Math.min(Number(f.guests.value)||original?.guests||2,roomFor(f.room.value).guests)
    f.guests.innerHTML = Array.from({length:roomFor(f.room.value).guests},(_,i)=>
      `<option value="${i+1}" ${i+1===count?'selected':''}>${i+1} khách</option>`).join('')
  }
  function read() {
    return { code:original?.code, alias:f.alias.value.trim(), start:f.start.value, end:f.end.value, room:f.room.value, guests:Number(f.guests.value) }
  }
  function update() {
    const row = read()
    const length = nights(row.start,row.end)
    f.end.min = row.start && row.start>=now ? addDays(row.start,1) : now
    const error = validate(row,rows,original)
    $('.error').textContent=error
    $('.total').innerHTML = length>0 ? `<span>${money(roomFor(row.room).rate)} × ${length} đêm</span>
      <strong>${money(roomFor(row.room).rate*length)}</strong>` : ''
    form.querySelector('[type=submit]').disabled=!!error
  }
  changeGuests()
  form.oninput = e=>{
    if(e.target===f.room) changeGuests()
    if(e.target===f.start && f.start.value && f.start.value>=f.end.value) f.end.value=addDays(f.start.value,1)
    update()
  }
  $('#back').onclick=()=>original?detail(original):modal.close()
  form.onsubmit = e=>{
    e.preventDefault()
    filter.status='Tất cả'
    filter.text=''
    apply(read(),original?'Đã cập nhật đơn':'Đã thêm đơn đặt phòng')
  }
  update()
}

document.addEventListener('click',e=>{
  const button = e.target.closest('button')
  if(!button) return
  const d = button.dataset
  if('close' in d) modal.close()
  if('add' in d) edit(null,d.add,d.date || (page==='lich-phong' ? selected : now))
  if(d.view) detail(rows.find(b=>b.code===d.view))
  if(d.week) {
    week = +d.week ? addDays(week,+d.week*7) : addDays(now,-1)
    refresh()
  }
  if(d.jump) { selected = d.jump; location.hash='lich-phong' }
  if(d.month || d.day) {
    selected = d.day || (+d.month ? monthAfter(selected,+d.month) : now)
    refresh()
  }
})
let outside = false
modal.onpointerdown = e=>{ outside = e.target===modal }
modal.onclick = e=>{ if(outside && e.target===modal) modal.close() }
$('#reset').onclick = ()=>{
  dialog('Đặt lại dữ liệu mẫu?',`<p>Khôi phục lịch minh họa ban đầu. Các đơn trên website vẫn được giữ nguyên.</p>
    <div class="row-actions"><button class="outline" data-close>Quay lại</button><button class="primary" id="restore">Đặt lại mẫu</button></div>`)
  $('#restore').onclick=()=>{resetExamples();modal.close();resetView();refresh();notify('Đã đặt lại dữ liệu mẫu')}
}
function resetView() {
  selected = now
  week = addDays(now,-1)
  filter.text = ''
  filter.status = 'Tất cả'
}
sample.onchange=()=>{
  localStorage.setItem(pref,String(sample.checked))
  resetView()
  refresh()
  notify(sample.checked?'Đang xem dữ liệu mẫu':'Đang xem đơn từ website')
}
window.addEventListener('hashchange',()=>{
  modal.close()
  refresh()
  window.scrollTo(0,0)
})
window.addEventListener('storage',e=>{
  if(![pref,'nang:sample-orders','nang-homestay:demo',null].includes(e.key)) return
  if(modal.open) modal.close()
  sample.checked = localStorage.getItem(pref)==='true' || (localStorage.getItem(pref)===null && !bookings().length)
  refresh()
})
function rollover() {
  if (today()===now) return
  now=today()
  resetView()
  refresh()
}
window.addEventListener('focus',rollover)
setInterval(rollover,60000)
refresh()
