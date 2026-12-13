import { icon } from './icons.js'
import { rooms } from './stay.js'

export const $ = (selector, parent = document) => parent.querySelector(selector)
export const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)]
export const en = localStorage.getItem('nang-language') === 'en'
export const t = (vi, english) => en ? english : vi
export const locale = t('vi-VN', 'en-GB')
export const countGuests = n => t(n + ' khách', n + (n === 1 ? ' guest' : ' guests'))
export const countNights = n => t(n + ' đêm', n + (n === 1 ? ' night' : ' nights'))
export const beds = n => t(n + ' giường đôi', n === 1 ? '1 double bed' : '2 double beds')
export const date = day => day ? day.split('-').reverse().join('/') : t('Chọn ngày', 'Select date')
export const price = amount => amount.toLocaleString('vi-VN') + ' ₫'
export const roomById = id => rooms.find(r => r.id === id)
export const closeButton = `<button class="round close" type="button" data-close aria-label="${t('Đóng','Close')}">${icon('close')}</button>`
export const panel = $('#panel')
export const calendar = $('#calendar')

export function showPanel(content, style) {
  panel.className = style
  panel.innerHTML = content
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  $('#dialog-title', panel)?.focus({ preventScroll: true })
}

for (const dialog of [panel, calendar]) {
  let outside
  dialog.addEventListener('pointerdown', e => { outside = e.target === dialog })
  dialog.addEventListener('click', e => {
    if (e.target.closest('[data-close]') || (e.target === dialog && outside)) dialog.close()
  })
  dialog.addEventListener('close', () => {
    if (!dialog.open) dialog.replaceChildren()
  })
}

export function stepper(node, value, max, change) {
  node.innerHTML = `<div class="stepper">
    <span>${t('Số khách','Guests')}<small>${t('Tối đa ','Up to ')}${countGuests(max)}</small></span>
    <div>
      <button type="button" class="round" aria-label="${t('Bớt khách','Remove guest')}" data-delta="-1">${icon('minus')}</button>
      <output>${value}</output>
      <button type="button" class="round" aria-label="${t('Thêm khách','Add guest')}" data-delta="1">${icon('plus')}</button>
    </div></div>`
  function update() {
    $('output', node).value = value
    $('[data-delta="-1"]', node).disabled = value <= 1
    $('[data-delta="1"]', node).disabled = value >= max
  }
  update()
  $$('[data-delta]', node).forEach(btn => btn.onclick = () => {
    value += Number(btn.dataset.delta)
    update()
    change(value)
  })
}
