// Sample rates per night in VND.
export const rooms = [
  { id: 'mai', name: 'Nắng Mai', area: 24, beds: 1, guests: 2, rate: 750000 },
  { id: 'vuon', name: 'Vườn Nhỏ', area: 28, beds: 1, guests: 2, rate: 850000 },
  { id: 'may', name: 'Gác Mây', area: 36, beds: 2, guests: 4, rate: 1150000 }
]

export const maxGuests = Math.max(...rooms.map(r => r.guests))
export const dayMs = 86400000
export const today = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Ho_Chi_Minh'
}).format(new Date())
export const iso = (date) => date.toISOString().slice(0, 10)
export const addDays = (day, offset) => iso(new Date(Date.parse(day) + offset * dayMs))
export const nights = (start, end) => (Date.parse(end) - Date.parse(start)) / dayMs

export function validDates(start, end) {
  const valid = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value)) && iso(new Date(value)) === value
  return valid(start) && valid(end) && start >= today() && end > start
}

// The guest form discards contact details. Admin can assign a display label.
const key = 'nang-homestay:demo'
export function saveBookings(rows) {
  localStorage.setItem(key, JSON.stringify(rows))
}
export function bookings() {
  const rows = JSON.parse(localStorage.getItem(key) || '[]')
  return rows.filter(row => rooms.some(r => r.id === row.room) &&
    /^NG-[A-F0-9]{8}$/.test(row.code) && /^\d{4}-\d{2}-\d{2}$/.test(row.start) &&
    /^\d{4}-\d{2}-\d{2}$/.test(row.end) && Number.isInteger(row.guests) && Number.isInteger(row.total))
}
export function busyRooms(start, end) {
  return bookings().filter(b => b.end > start && b.start < end).map(b => b.room)
}
export function reserve(room, { start, end, guests }) {
  if (!validDates(start, end)) throw new Error('dates')
  if (guests > room.guests || guests < 1) throw new Error('details')
  if (busyRooms(start, end).includes(room.id)) throw new Error('unavailable')
  const code = 'NG-' + crypto.randomUUID().slice(0,8).toUpperCase()
  const row = { code, room: room.id, start, end, guests, total: room.rate * nights(start,end) }
  saveBookings([row, ...bookings()])
  return row
}
export function cancelBooking(code) {
  saveBookings(bookings().filter(b => b.code !== code))
}
