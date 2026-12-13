import { $, $$, t, panel, showPanel, date, countNights, countGuests, beds, price, stepper, roomById, closeButton } from './ui.js'
import { nights, validDates, bookings, busyRooms, reserve, cancelBooking } from './stay.js'
import { pickDates } from './calendar.js'
import { icon } from './icons.js'

export const descriptions = {
  mai: t('Cửa sổ ôm lấy góc phòng. Kéo rèm lên là thấy nắng trải từ đồi thông đến tận chân giường.',
    'Pull back the curtains to let the morning sun in through the corner windows overlooking the pine hills.'),
  vuon: t('Từ giường bước thẳng ra khoảng sân riêng, có sẵn hai chiếc ghế dưới tán cây và một vườn cẩm tú cầu.',
    'Step straight out onto your private terrace, with two chairs in the shade among the hydrangeas.'),
  may: t('Hai giường đôi dưới mái gỗ, cửa sổ rộng nhìn ra rừng thông. Vừa vặn cho một gia đình nhỏ hoặc bốn người bạn.',
    'Two double beds under the timber roof and a wide window onto the pines. A cosy space for a family or four friends.')
}
const storageError = t('Không thể truy cập bộ nhớ trình duyệt.', 'Browser storage is unavailable.')
const unavailable = t('Phòng đã có khách vào những ngày này. Bạn chọn ngày khác nhé.', 'This room is booked. Please choose different dates.')
const localNote = t('Đặt thử trên trình duyệt này · Không giữ phòng thật.', 'Demo only · No real booking will be made.')
const heading = text => `<h2 id="dialog-title" tabindex="-1">${text}</h2>`

function dateFields() {
  return `<div class="cal-fields">
    <button data-date="start">${t('Nhận phòng','Check-in')}<b></b></button>
    <button data-date="end">${t('Trả phòng','Check-out')}<b></b></button>
  </div>`
}
const photo = room => `<img class="room-photo" src="./images/${room.id}.webp" alt="${room.name}">`

export function roomDetails(room, selection, onChange, draft = {}) {
  let stay = selection
  showPanel(`<div class="detail-layout">
    ${closeButton}${photo(room)}
    <div class="detail">
      ${heading(room.name)}
      <div class="specs">
        <span>${icon('people')}${countGuests(room.guests)}</span>
        <span>${icon('bed')}${beds(room.beds)}</span>
        <span>${icon('area')}${room.area} m²</span>
      </div>
      <p>${descriptions[room.id]}</p>
      <div class="specs amenities">
        <span>${icon('wifi')}Wi-Fi</span>
        <span>${icon('bath')}${t('Tắm riêng','Private bath')}</span>
        <span>${icon('cup')}${t('Bếp chung','Shared kitchen')}</span>
      </div>
      ${dateFields()}
      <div class="guest-step"></div>
      <p class="error" role="alert"></p>
      <div class="amount"></div>
      <button id="continue" class="button"></button>
    </div></div>`, 'room-dialog')

  const next = $('#continue')
  const error = $('.error',panel)
  const select = part => pickDates(stay,part, picked => { stay = picked; update() })
  const fields = $$('[data-date]',panel)
  fields.forEach(field => field.onclick = () => select(field.dataset.date))
  stepper($('.guest-step'),stay.guests,room.guests,n => stay.guests = n)
  function update() {
    error.textContent = ''
    fields.forEach(btn => $('b',btn).textContent = date(stay[btn.dataset.date]))
    const ready = validDates(stay.start,stay.end)
    const length = ready ? nights(stay.start,stay.end) : 1
    $('.amount',panel).innerHTML = ready ? `<span>${price(room.rate)} × ${countNights(length)}</span>
      <strong>${price(room.rate * length)}</strong>` : `<span>${t('Giá mỗi đêm','Nightly rate')}</span><strong>${price(room.rate)}</strong>`
    next.innerHTML = (ready ? t('Đặt phòng','Book now') : t('Chọn ngày','Select dates')) + icon('arrow')
  }
  update()
  next.onclick = () => {
    if (!validDates(stay.start,stay.end)) return select('start')
    const { start,end } = stay
    next.disabled = true
    try {
      const busy = busyRooms(start, end)
      if (busy.includes(room.id)) error.textContent = unavailable
      else checkout(room,stay,onChange,draft)
    } catch { error.textContent = storageError }
    finally { next.disabled = false }
  }
}

function summary(row) {
  const room = roomById(row.room)
  return `<div class="booking-summary">
    ${photo(room)}
    <div><strong>${room.name}</strong>
      <span>${date(row.start)} – ${date(row.end)}</span>
      <span>${countGuests(row.guests)} · ${countNights(nights(row.start,row.end))}</span>
    </div></div>
    <div class="amount"><span>${t('Tổng cộng','Total')}</span><strong>${price(row.total)}</strong></div>`
}
function checkout(room, stay, onChange, draft) {
  const row = {room:room.id, ...stay, total:room.rate*nights(stay.start,stay.end)}
  showPanel(`<div class="dialog-body">
    ${closeButton}${heading(t('Thông tin đặt phòng','Booking details'))}
    ${summary(row)}
    <form id="booking" autocomplete="off">
      <label>${t('Họ và tên','Full name')}<input name="name" autocomplete="name" maxlength="80" required pattern=".*\\S.*"></label>
      <label>${t('Số điện thoại','Phone number')}<input type="tel" name="phone" autocomplete="tel" maxlength="24" required></label>
      <label>${t('Lời nhắn','Message')} <small>${t('(không bắt buộc)','(optional)')}</small><textarea name="note" rows="2" maxlength="500"></textarea></label>
      <div class="error" role="alert"></div>
      <div class="form-actions">
        <button type="button" id="back" class="link">${t('Quay lại','Back')}</button>
        <button class="button" type="submit">${t('Xác nhận đặt thử','Try booking')}</button>
      </div>
      <p class="hint">${localNote}</p>
    </form>
  </div>`, 'checkout')
  const form = $('#booking')
  for (const [key,value] of Object.entries({name:t('Khách trải nghiệm','Demo guest'),phone:'0000000000',...draft})) {
    form.elements.namedItem(key).value = value
  }
  const read = () => Object.fromEntries(new FormData(form))
  const back = $('#back')
  back.onclick = () => roomDetails(room,stay,onChange,read())
  const phone = $('input[type=tel]',form)
  phone.oninput = () => phone.setCustomValidity('')
  form.onsubmit = e => {
    e.preventDefault()
    if (!/^\+?\d{8,15}$/.test(phone.value.replace(/[ ()-]/g,''))) {
      phone.setCustomValidity(t('Vui lòng nhập số điện thoại gồm 8 đến 15 chữ số.', 'Enter a phone number with 8 to 15 digits.'))
      phone.reportValidity()
      return
    }
    const submit = $('[type=submit]',form)
    submit.disabled = back.disabled = true
    try {
      const booking = reserve(room,stay)
      if (form.isConnected) {
        showPanel(`<div class="dialog-body success">
          ${closeButton}<img src="./sun.svg" width="72" height="72" alt="">
          ${heading(t('Đã đặt thử!','Demo complete!'))}
          <p>${t('Mã đặt phòng','Booking code')} <b>${booking.code}</b></p>
          ${summary(booking)}
          <button data-close class="button">${t('Xong','Done')}</button>
          <p class="hint">${localNote}</p>
        </div>`, 'checkout')
      }
      onChange()
    } catch (err) {
      $('.error',form).textContent = ({ unavailable, dates:t('Vui lòng chọn lại ngày.', 'Please reselect dates.'),
        details:t('Vui lòng kiểm tra lại thông tin.', 'Please check your details.') })[err.message] || storageError
      submit.disabled = back.disabled = false
    }
  }
}

export function myStays(onChange) {
  showPanel(`<div class="dialog-body">
    ${closeButton}${heading(t('Đơn của tôi','My bookings'))}
    <div id="orders">${t('Đang tải…','Loading…')}</div>
  </div>`,'checkout')
  const list = $('#orders')
  try {
    const rows = bookings()
    if (!list.isConnected) return
    if (!rows.length) {
      list.textContent = t('Bạn chưa có đơn đặt phòng trên trình duyệt này.', 'No bookings in this browser.')
      return
    }
    list.innerHTML = rows.map((row,i) => `<article>
      <b>${row.code}</b>${summary(row)}
      <button class="link" data-cancel="${i}">${t('Hủy đặt phòng','Cancel booking')}</button>
    </article>`).join('')
    $$('[data-cancel]',list).forEach(btn => btn.onclick = () => {
      const row = rows[btn.dataset.cancel]
      showPanel(`<div class="dialog-body">${closeButton}
        ${heading(t('Hủy đặt phòng?', 'Cancel booking?'))}
        ${summary(row)}
        <div class="error" role="alert"></div>
        <div class="form-actions">
          <button id="keep" class="link">${t('Giữ phòng','Keep booking')}</button>
          <button id="confirm-cancel" class="button">${t('Xác nhận hủy','Confirm cancellation')}</button>
        </div></div>`, 'checkout')
      $('#keep').onclick = () => myStays(onChange)
      const confirm = $('#confirm-cancel')
      confirm.onclick = () => {
        confirm.disabled = true
        try {
          cancelBooking(row.code)
          onChange()
          if (confirm.isConnected) myStays(onChange)
        } catch {
          confirm.disabled = false
          if (confirm.isConnected) $('.error',panel).textContent = storageError
        }
      }
    })
  } catch { list.textContent = storageError }
}
