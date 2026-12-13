import { $, $$, t, en, showPanel, date, countGuests, countNights, beds, price, stepper, roomById, closeButton } from './ui.js'
import { rooms, maxGuests, validDates, nights, busyRooms } from './stay.js'
import { icon } from './icons.js'
import { pickDates } from './calendar.js'
import { descriptions, roomDetails, myStays } from './booking.js'

if (en) {
  document.documentElement.lang = 'en'
  $$('[data-en]').forEach(n => n.textContent = n.dataset.en)
  $$('[data-en-label]').forEach(n => n.setAttribute('aria-label', n.dataset.enLabel))
  $$('[data-en-alt]').forEach(n => n.alt = n.dataset.enAlt)
  $('#language span').textContent = 'EN'
}
$$('i[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon, el.className))
$('#footer-brand').append($('.brand').cloneNode(true))

function closeMenus() {
  $$('.popover').forEach(el => el.hidden = true)
  $$('[aria-expanded]').forEach(el => el.setAttribute('aria-expanded', 'false'))
  $('#nav').classList.remove('open')
  $('.menu-toggle').innerHTML = icon('menu')
}
function toggleMenu(btn, onOpen) {
  const open = btn.getAttribute('aria-expanded') === 'true'
  closeMenus()
  if (!open) {
    btn.setAttribute('aria-expanded','true')
    onOpen()
  }
}
$('.menu-toggle').onclick = e => toggleMenu(e.currentTarget, () => {
  $('#nav').classList.add('open')
  $('.menu-toggle').innerHTML = icon('close')
})
$('#language').onclick = e => toggleMenu(e.currentTarget, () => $('#languages').hidden = false)
$$('[data-language]').forEach(btn => {
  if (btn.dataset.language === document.documentElement.lang) btn.innerHTML += icon('check')
  btn.onclick = () => {
    closeMenus()
    if (btn.dataset.language === document.documentElement.lang) return
    localStorage.setItem('nang-language',btn.dataset.language)
    location.reload()
  }
})
document.addEventListener('click', e => {
  if (!e.composedPath().some(node => node.matches?.('.language,.menu-toggle,.guest-wrap'))) closeMenus()
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenus()
})

let slide = 0
const frames = $$('.frames img')
function advance(delta) {
  slide = (slide + delta + frames.length) % frames.length
  frames.forEach((el, i) => el.classList.toggle('visible', i === slide))
  $('#index').textContent = '0' + (slide+1)
  $('.track').style.setProperty('--offset', slide * 100 + '%')
}
$('#next').onclick = () => advance(1)
$('#previous').onclick = () => advance(-1)
function swipe(node, change) {
  let x, y
  node.ontouchstart = e => {
    x = e.touches[0].clientX
    y = e.touches[0].clientY
  }
  node.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - x
    const dy = e.changedTouches[0].clientY - y
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)*1.5) change(dx > 0 ? -1 : 1)
  }
}
swipe($('.hero-view'), advance)

const photos = [
  ['nha', t('Sân trước','Front garden')], ['bep',t('Bếp chung','Shared kitchen')],
  ...rooms.map(r => [r.id,r.name])
]
function gallery(id) {
  let pos = photos.findIndex(photo => photo[0] === id)
  showPanel(`<div class="viewer">${closeButton}
    <img alt="">
    <div>
      <button class="round" id="prev-photo" aria-label="${t('Ảnh trước','Previous')}">${icon('arrow','left')}</button>
      <span id="dialog-title" tabindex="-1" aria-live="polite"></span>
      <button class="round" id="next-photo" aria-label="${t('Ảnh sau','Next')}">${icon('arrow')}</button>
    </div></div>`, 'gallery')
  const change = delta => {
    pos = (pos + photos.length + delta) % photos.length
    const [key, label] = photos[pos]
    $('.viewer img').src = './images/' + key + '.webp'
    $('.viewer img').alt = label
    $('#dialog-title').textContent = label + '   ·   0' + (pos + 1) + ' / 05'
  }
  $('#prev-photo').onclick = () => change(-1)
  $('#next-photo').onclick = () => change(1)
  $('.viewer').onkeydown = e => {
    if (e.key === 'ArrowRight') change(1)
    if (e.key === 'ArrowLeft') change(-1)
  }
  swipe($('.viewer'), change)
  change(0)
}
$$('[data-photo]').forEach(btn => btn.onclick = () => gallery(btn.dataset.photo))

let stay = { start: '', end: '', guests: 2 }
let filtered = false

function updateFields() {
  $('.date-start').textContent = date(stay.start)
  $('.date-end').textContent = date(stay.end)
  $('#guest-total').textContent = countGuests(stay.guests)
}
function setStay(selection) {
  stay = selection
  updateFields()
  if (filtered) showAll()
}

function renderRooms(list) {
  const length = filtered ? nights(stay.start,stay.end) : 1
  const unit = filtered ? countNights(length) : t('đêm','night')
  $('#room-list').classList.toggle('single',list.length === 1)
  $('#room-list').classList.toggle('pair',list.length === 2)
  $('#room-list').innerHTML = list.map(room => `<article class="room-card">
    <div class="cover"><img src="./images/${room.id}.webp" loading="lazy" alt="${room.name}"></div>
    <div>
      <h3><button data-id="${room.id}">${room.name}</button><span class="round">${icon('upRight')}</span></h3>
      <p><span>${countGuests(room.guests)}</span><span>${beds(room.beds)}</span><span>${room.area} m²</span></p>
      ${list.length === 1 ? `<p class="brief">${descriptions[room.id]}</p>` : ''}
      <div class="price"><strong>${price(room.rate * length)}</strong> / ${unit}</div>
    </div>
  </article>`).join('')
  $$('[data-id]').forEach(button => button.onclick = () => {
    const room = roomById(button.dataset.id)
    roomDetails(room, { ...stay, guests: Math.min(stay.guests, room.guests) }, refresh)
  })
}
function showAll() {
  filtered = false
  $('#results').replaceChildren()
  renderRooms(rooms)
}
function refresh() {
  if (filtered) searchRooms(false)
}
window.addEventListener('storage', event => {
  if (event.key === 'nang-homestay:demo') {
    refresh()
    if ($('#orders')) myStays(refresh)
  }
})

function searchRooms(scroll = true) {
  if (!validDates(stay.start,stay.end)) {
    pickDates(stay,'start', selected => { setStay(selected); searchRooms() })
    return
  }
  filtered = true
  const results = $('#results')
  const list = $('#room-list')
  results.textContent = t('Đang tìm phòng…','Checking rooms…')
  list.replaceChildren()
  try {
    const busy = busyRooms(stay.start, stay.end)
    const found = rooms.filter(room => !busy.includes(room.id) && room.guests >= stay.guests)
    results.innerHTML = `<span>${date(stay.start)} – ${date(stay.end)} &nbsp;·&nbsp; ${countGuests(stay.guests)}</span>
      <button id="change">${t('Thay đổi','Change')}</button>
      <button id="clear">${t('Xem tất cả','Show all')}</button>`
    $('#clear').onclick = () => { setStay({ start:'',end:'',guests:2 }) }
    $('#change').onclick = quickBooking
    renderRooms(found)
    if (!found.length) {
      list.innerHTML = `<div class="no-rooms"><p>${t('Không còn phòng phù hợp cho những ngày này.','No rooms available for these dates.')}</p>
        <button class="button">${t('Chọn ngày khác','Change dates')}</button></div>`
      $('.no-rooms button').onclick = quickBooking
    }
  } catch {
    results.innerHTML = `${t('Chưa kiểm tra được phòng trống.','Could not check availability.')}
      <button>${t('Thử lại','Try again')}</button>`
    $('button',results).onclick = () => searchRooms()
  }
  if (scroll) {
    $('#phong').focus({preventScroll:true})
    $('#phong').scrollIntoView()
  }
}

function quickBooking() {
  pickDates(stay,'start', selected => { setStay(selected); searchRooms() }, true)
}
$('[data-book]').onclick = quickBooking
$('#search').onclick = () => searchRooms()
$$('.search-bar [data-date]').forEach(btn => {
  btn.onclick = () => pickDates(stay,btn.dataset.date,setStay)
})
$('#guest-trigger').onclick = e => toggleMenu(e.currentTarget, () => {
  const popup = $('#guest-popup')
  popup.hidden = false
  stepper(popup,stay.guests,maxGuests,n => setStay({ ...stay, guests: n }))
  popup.insertAdjacentHTML('beforeend',`<button class="button">${t('Xong','Done')}</button>`)
  $('.button',popup).onclick = () => {
    closeMenus()
    $('#guest-trigger').focus()
  }
})
$('#my-stays').onclick = () => myStays(refresh)
updateFields()
showAll()

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],
          {duration:720,easing:'cubic-bezier(.22,.65,.22,1)'})
        reveal.unobserve(entry.target)
      }
    })
  }, { threshold:.08 })
  $$('.house-photo,.story,.room-card').forEach(el => reveal.observe(el))
}
