import { rooms, today, addDays, nights } from '../js/stay.js'
import { icon, esc, tag, photo, money, date, short, month, num, weekday, pager, orderLabel } from './display.js'
import { roomFor, guest, activeOn, status, firstOfMonth, monthAfter, monthStats, overlap } from './data.js'

function roomCard(room, booking, day) {
  const label = booking ? esc(guest(booking))+' · '+booking.guests+' khách' : money(room.rate)+' / đêm'
  const state = booking ? status(booking,today()) : 'Còn trống'
  const action = booking ? `data-view="${booking.code}"` : `data-add="${room.id}" data-date="${day}"`
  return `<button class="room ${room.id}" ${action}>
    ${photo(room.id)}${tag(state)}
    <span class="caption"><span class="room-name">${room.name}</span>
    <span>${booking ? icon('people') : icon('bed')}${label}</span></span>
    <span class="circle">${icon(booking ? 'upRight' : 'plus')}</span>
  </button>`
}

function timeline(list,start,now) {
  const days = Array.from({length:7},(_,i)=>addDays(start,i))
  const end = addDays(start,7)
  const header = days.map(d => `<button data-jump="${d}" class="date ${now===d?'today':''}" title="Xem ngày ${date(d)}">
    ${weekday(d)}<b>${num(d)}</b></button>`).join('')
  const rows = rooms.map(room => {
    const cells = days.map((day,i) => {
      const available = !activeOn(list,room.id,day) && day>=now
      const cls = `class="cell ${day===now?'tint':''}" style="grid-column:${i+2}"`
      return available ? `<button ${cls} data-add="${room.id}" data-date="${day}" aria-label="Đặt ${room.name} ngày ${date(day)}">${icon('plus')}</button>` : `<span ${cls}></span>`
    }).join('')
    const stays = list.filter(b=>b.room===room.id && overlap(b,start,end)).map(b => {
      const left = Math.max(0,nights(start,b.start)), right = Math.min(7,nights(start,b.end))
      const name = guest(b)
      const initials = name.split(/\s+/).map(word=>word[0]).slice(-2).join('').toUpperCase()
      return `<button class="bar" data-view="${b.code}" style="grid-column:${left+2}/${right+2}" title="${orderLabel(b)}" aria-label="${orderLabel(b)}">
        <span class="long-name">${esc(name)}</span><span class="initials">${esc(b.alias?initials:b.code.slice(-2))}</span></button>`
    }).join('')
    return `<div class="track ${room.id}"><span class="name">${icon(room.id)}${room.name}</span>${cells}${stays}</div>`
  }).join('')
  const label = short(start)+' – '+short(days[6])
  return `<section class="sheet timeline">
    <div class="sheet-title"><h2>Lịch phòng</h2>${pager(label,'week')}</div>
    <div class="track days"><button class="now" data-week="0">Hôm nay</button>${header}</div>
    ${rows}
  </section>`
}

function tasks(list,now) {
  const events = list.filter(b=> b.start===now || b.end===now)
    .sort((a,b)=>a.start.localeCompare(b.start))
  const body = events.map(b => {
    const arrive = b.start===now
    const done = arrive ? b.checkedIn : b.checkedOut
    return `<button class="event" data-view="${b.code}">
      <span class="event-icon ${arrive?'in':'out'}">${icon(arrive?'enter':'leave')}</span>
      <span class="event-info"><b>${esc(guest(b))}</b><span>${arrive?'Nhận':'Trả'} · ${roomFor(b.room).name}</span></span>
      <span class="hour">${done ? '<span class="done">'+icon('check')+' Xong</span>' : arrive?'14:00':'12:00'}</span>
      ${icon('next')}
    </button>`
  }).join('')
  return `<section class="sheet events"><div class="sheet-title"><h2>Khách đến & đi</h2><span class="counter">${events.length}</span></div>
    ${body || '<div class="empty">'+icon('mai')+'Hôm nay không có lượt nhận hay trả phòng.</div>'}
  </section>`
}

export function overview(rows,week) {
  const now = today()
  const cards = rooms.map(r=>roomCard(r,activeOn(rows,r.id,now),now)).join('')
  return `<section class="rooms">${cards}</section>
    <div class="columns">${timeline(rows,week,now)}${tasks(rows,now)}</div>`
}

export function calendar(rows,day) {
  const start = firstOfMonth(day), end = monthAfter(day)
  const now = today()
  const offset = (new Date(start).getUTCDay()+6)%7
  let html = '<div></div>'.repeat(offset)
  for(let d=start; d<end; d=addDays(d,1)) {
    const taken = rooms.filter(r=>activeOn(rows,r.id,d))
    html += `<button data-day="${d}" ${d===day?'aria-pressed="true"':''} class="${d===now?'today':''}" aria-label="${date(d)}, ${taken.length} phòng đã đặt">
      <b>${num(d)}</b><span class="dots">${taken.map(r=>'<i class="'+r.id+'"></i>').join('')}</span>
    </button>`
  }
  const items = rooms.map(room=>{
    const b = activeOn(rows,room.id,day)
    const action = b ? `data-view="${b.code}"` : day<now?'disabled':`data-add="${room.id}" data-date="${day}"`
    return `<button class="event day-room ${room.id}" ${action}>${photo(room.id)}
      <span class="event-info"><b>${room.name}</b><span>${b ? esc(guest(b))+' · '+b.guests+' khách' : 'Còn trống'}</span></span>
      ${icon(b?'next':'plus')}</button>`
  }).join('')
  return `<div class="columns calendar">
    <section class="sheet">
      <div class="sheet-title">${pager(month(day),'month')}<button class="now" data-month="0">Hôm nay</button></div>
      <div class="month-grid">${['T2','T3','T4','T5','T6','T7','CN'].map(s=>'<span>'+s+'</span>').join('')}${html}</div>
      <div class="legend">${rooms.map(r=>'<span><i class="'+r.id+'"></i>'+r.name+'</span>').join('')}</div>
    </section>
    <section class="sheet events"><div class="sheet-title"><h2>Đêm ${short(day)}</h2></div>${items}</section>
  </div>`
}

export function orders(rows, filter) {
  const stats = monthStats(rows,today())
  const options = ['Tất cả','Chờ nhận','Đang ở','Chờ trả','Sắp đến','Đã trả']
  return `<section class="stats sheet">
    <div><span>Tiền phòng dự kiến</span><b>${money(stats.revenue)}</b></div>
    <div><span>Đêm phòng đã đặt</span><b>${stats.count}</b></div>
    <div><span>Công suất phòng</span><b>${stats.percent}%</b><progress value="${stats.percent}" max="100"></progress></div>
  </section>
  <section class="sheet list">
    <div class="filters">
      <label>${icon('search')}<input aria-label="Tìm đơn" id="query" type="search" placeholder="Tìm tên, mã đơn, phòng" value="${esc(filter.text)}"></label>
      <select id="state" aria-label="Trạng thái">${options.map(s=>`<option ${filter.status===s?'selected':''}>${s}</option>`).join('')}</select>
    </div>
    <div id="matches">${results(rows,filter)}</div>
  </section>`
}
const normalize = str => str.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
export function results(rows,filter) {
  const now = today()
  const found = rows.filter(b => {
    const text = normalize([guest(b),b.code,roomFor(b.room).name].join(' '))
    return (filter.status==='Tất cả' || status(b,now)===filter.status) && text.includes(normalize(filter.text.trim()))
  }).sort((a,b) => {
    const past = r => status(r,now)==='Đã trả'
    if(past(a)!==past(b)) return past(a)?1:-1
    return past(a)?b.end.localeCompare(a.end):a.start.localeCompare(b.start)
  })
  if (!found.length) return '<div class="empty">Không có đơn phù hợp.</div>'
  return `<div class="order-row labels"><span>Khách</span><span>Phòng</span><span>Nhận – Trả</span><span>Tổng tiền</span><span>Trạng thái</span></div>`
    +found.map(b=>`<button class="order-row" data-view="${b.code}">
      <span class="who"><b>${esc(guest(b))}</b><small>${b.code}</small></span>
      <span class="which">${roomFor(b.room).name}</span>
      <span class="when">${short(b.start)} – ${date(b.end)}</span>
      <span class="cost">${money(b.total)}</span>
      ${tag(status(b,now))}${icon('next')}
    </button>`).join('')
}
