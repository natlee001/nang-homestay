import { $, $$, t, date, locale, calendar, stepper, closeButton, countNights } from './ui.js'
import { today, iso, addDays, nights, maxGuests } from './stay.js'
import { icon } from './icons.js'

const monthStart = day => day.slice(0, 7) + '-01'
const shiftMonth = (day, n) => {
  const d = new Date(monthStart(day))
  d.setUTCMonth(d.getUTCMonth() + n)
  return iso(d)
}

export function pickDates(initial, focus, done, withGuests = false) {
  let { start, end, guests } = initial
  const now = today()
  if (!start || start < now) start = end = ''
  let selectingEnd = focus === 'end' && !!start
  let month = monthStart((selectingEnd && end) || start || now)

  calendar.innerHTML = `<div class="cal-body">
    ${closeButton}
    <h2 id="cal-title">${withGuests ? t('Đặt phòng','Book your stay') : t('Chọn ngày','Choose dates')}</h2>
    <div class="cal-fields">
      <button data-part="start">${t('Nhận phòng','Check-in')}<b></b></button>
      <button data-part="end">${t('Trả phòng','Check-out')}<b></b></button>
    </div>
    <div class="month-nav">
      <button class="round" id="back-month" aria-label="${t('Tháng trước','Previous month')}">${icon('arrow','left')}</button>
      <strong aria-live="polite"></strong>
      <button class="round" id="next-month" aria-label="${t('Tháng sau','Next month')}">${icon('arrow')}</button>
    </div>
    <div class="week">${t(['T2','T3','T4','T5','T6','T7','CN'],['Mo','Tu','We','Th','Fr','Sa','Su']).map(d=>'<span>'+d+'</span>').join('')}</div>
    <div class="days"></div>
    ${withGuests ? '<div class="cal-guests"></div>' : ''}
    <div class="cal-footer">
      <button class="link" id="reset-dates">${t('Chọn lại','Reset')}</button>
      <button class="button" id="apply-dates"></button>
    </div>
  </div>`
  if (withGuests) stepper($('.cal-guests'), guests, maxGuests, n => guests = n)

  function render() {
    $('[data-part=start] b').textContent = date(start)
    $('[data-part=end] b').textContent = date(end)
    $$('[data-part]').forEach(b => b.classList.toggle('active', (b.dataset.part === 'end') === selectingEnd))
    const first = new Date(month)
    $('.month-nav strong').textContent = t(
      'Tháng ' + (first.getUTCMonth()+1) + ', ' + first.getUTCFullYear(),
      first.toLocaleString('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' })
    )
    $('#back-month').disabled = month <= monthStart(now)
    $('#next-month').disabled = month === '9999-12-01'
    const padding = (first.getUTCDay() + 6) % 7
    const length = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth()+1, 0)).getUTCDate()
    let html = '<span></span>'.repeat(padding)
    for (let i = 0; i < length; i++) {
      const day = addDays(month, i)
      const label = new Date(day).toLocaleString(locale, { timeZone: 'UTC', dateStyle: 'full' })
      const selected = day === start || day === end
      html += `<button data-day="${day}" aria-label="${label}" aria-pressed="${selected}"
        class="${day === now ? 'today ' : ''}${day > start && day < end ? 'between' : ''}"
        ${day < now ? 'disabled' : ''}>${i+1}</button>`
    }
    $('.days').innerHTML = html
    $('#apply-dates').disabled = !(start && end)
    $('#apply-dates').textContent = (withGuests ? t('Tìm phòng','Find rooms') : t('Áp dụng','Apply'))
      + (start && end ? ' · ' + countNights(nights(start,end)) : '')
  }

  $('.days').onclick = e => {
    const day = e.target.dataset.day
    if (!day) return
    if (selectingEnd && day > start) {
      end = day
      selectingEnd = false
    } else {
      start = day
      end = ''
      selectingEnd = true
    }
    render()
    $('[data-day="' + day + '"]').focus({ preventScroll: true })
  }
  $('[data-part=start]').onclick = () => {
    selectingEnd = false
    month = monthStart(start || now)
    render()
  }
  $('[data-part=end]').onclick = () => {
    selectingEnd = !!start
    month = monthStart(end || start || now)
    render()
  }
  $('#reset-dates').onclick = () => {
    start = end = ''
    selectingEnd = false
    month = monthStart(now)
    render()
  }
  $('#back-month').onclick = () => { month = shiftMonth(month, -1); render() }
  $('#next-month').onclick = () => { month = shiftMonth(month, 1); render() }
  $('#apply-dates').onclick = () => {
    calendar.close()
    done({ start, end, guests })
  }
  render()
  calendar.showModal()
}
