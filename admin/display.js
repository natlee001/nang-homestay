import { icon as sharedIcon } from '../js/icons.js'
import { roomFor, guest, status } from './data.js'
import { today } from '../js/stay.js'
const paths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
  book: '<rect x="4" y="4" width="16" height="18" rx="3"/><rect x="9" y="2" width="6" height="4" rx="1" fill="var(--bg)"/><path d="M8 11h8M8 15h6"/>',
  mai: '<circle cx="12" cy="12" r="5"/><path d="M12 1v3m8-1-2.5 3M23 12h-3m.5 8-3-2.5M12 23v-3M4 20l2.5-2.5M1 12h3M4 4l2.5 2.5"/>',
  may: '<path d="M6 18a5 5 0 0 1 0-10 6 6 0 0 1 11.7 2A4 4 0 1 1 19 18Z"/>',
  vuon: '<path d="M12 22v-9C12 6 20 5 22 5c0 7-4 10-10 10C5 15 2 11 2 6c7 0 10 3 10 9"/>',
  prev: '<path d="m14.5 6-6 6 6 6"/>', next: '<path d="m9.5 6 6 6-6 6"/>',
  enter: '<path d="M13 3h5q3 0 3 3v12q0 3-3 3h-5M2 12h13m-5-5 5 5-5 5"/>',
  leave: '<path d="M11 3H6Q3 3 3 6v12q0 3 3 3h5m-2-9h13m-5-5 5 5-5 5"/>',
  edit: '<path d="m15 5 4 4m-2-6a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5Z"/>'
}
export function icon(name) {
  if (!paths[name]) return sharedIcon(name)
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${paths[name]}</svg>`
}
export const esc = value => String(value).replace(/[&<>"']/g,c => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
})[c])
export const money = n => n.toLocaleString('vi-VN') + ' ₫'
export const date = day => day.split('-').reverse().join('/')
export const short = day => date(day).slice(0,5)
export const month = day => 'Tháng ' + Number(day.slice(5,7)) + ', ' + day.slice(0,4)
export const num = day => Number(day.slice(-2))
export const weekday = day => ['CN','T2','T3','T4','T5','T6','T7'][new Date(day).getUTCDay()]
export const fullDate = day => {
  const value = new Date(day).toLocaleDateString('vi-VN',{dateStyle:'full',timeZone:'UTC'})
  return value.charAt(0).toUpperCase()+value.slice(1)
}
export const photo = id => `<img src="../images/${id}.webp" alt="">`
export const tag = text => {
  const color = {'Đang ở':'green','Chờ nhận':'yellow','Sắp đến':'blue','Chờ trả':'peach'}[text] || 'neutral'
  return `<span class="tag ${color}">${text}</span>`
}
export const orderLabel = b => esc(`${guest(b)}, ${roomFor(b.room).name}, ${short(b.start)} – ${short(b.end)}, ${status(b,today())}`)
export function pager(label, type) {
  const unit = type === 'week' ? 'Tuần' : 'Tháng'
  return `<div class="pager">
    <button data-${type}="-1" aria-label="${unit} trước">${icon('prev')}</button>
    <button data-${type}="0" title="Về hôm nay">${label}</button>
    <button data-${type}="1" aria-label="${unit} sau">${icon('next')}</button>
  </div>`
}
