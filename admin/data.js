import { rooms, bookings, saveBookings, addDays, nights, today, iso } from '../js/stay.js?v=2'

const demoKey = 'nang:sample-orders'
export const pref = 'nang:sample-mode'
export const roomFor = id => rooms.find(r => r.id === id)
export const guest = row => row.alias || 'Khách #' + row.code.slice(-4)
export const firstOfMonth = day => day.slice(0,7) + '-01'
export function monthAfter(day, offset = 1) {
  const date = new Date(firstOfMonth(day))
  date.setUTCMonth(date.getUTCMonth()+offset)
  return iso(date)
}
export const overlap = (row, start, end) => row.start < end && row.end > start
export const activeOn = (rows, room, day) => rows.find(b => b.room === room && b.start <= day && day < b.end)

export function status(row, day) {
  if (row.end < day || row.checkedOut) return 'Đã trả'
  if (row.end === day) return 'Chờ trả'
  if (row.start > day) return 'Sắp đến'
  if (row.start === day && !row.checkedIn) return 'Chờ nhận'
  return 'Đang ở'
}

function examples(now) {
  const list = [
    ['mai', -1, 2, 'Minh Anh', 2], ['mai', 3, 5, 'Thảo Vy', 1],
    ['vuon', -3, 0, 'Bảo Ngọc', 2], ['vuon', 0, 3, 'Hoàng Nam', 2], ['vuon', 4, 7, 'Gia Hân', 2],
    ['may', -2, 0, 'Khánh Linh', 4], ['may', 1, 4, 'Tuấn Kiệt', 3],
    ['vuon', 9, 12, 'Hà An', 1], ['mai', 7, 10, 'Vân Anh', 2], ['may', 6, 8, 'Thanh Tâm', 4],
    ['may', -7, -4, 'Ngọc Mai', 3], ['mai', -5, -2, 'Đức Trí', 2], ['vuon', -8, -6, 'Minh Thư', 1]
  ]
  return list.map(([room, from, to, alias, guests], i) => ({
    room, alias, guests, code: 'MAU-' + (1001+i), start:addDays(now,from), end:addDays(now,to),
    checkedIn:from < 0, checkedOut:to < 0, total:(to-from)*roomFor(room).rate
  }))
}

export function load(sample) {
  if (!sample) return bookings()
  const value = localStorage.getItem(demoKey)
  if (!value) return examples(today())
  return JSON.parse(value).filter(row => row && roomFor(row.room)
    && /^(MAU-\d{4}|NG-[0-9A-F]{8})$/.test(row.code) && validDay(row.start) && validDay(row.end)
    && Number.isInteger(row.guests) && Number.isInteger(row.total) && typeof row.alias==='string')
}
export function resetExamples() { localStorage.removeItem(demoKey) }

function validDay(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && iso(new Date(s)) === s
}

export function validate(row, others, original) {
  const room = roomFor(row.room)
  if (!room || !Number.isInteger(row.guests) || row.guests < 1 || row.guests > room.guests) return 'Số khách vượt sức chứa của phòng.'
  if (!validDay(row.start) || !validDay(row.end) || row.start >= row.end) return 'Ngày trả phải sau ngày nhận.'
  if (row.start < today() && row.start !== original?.start) return 'Chọn ngày nhận từ hôm nay.'
  if (others.some(b => b.room === room.id && b.code !== original?.code && overlap(b,row.start,row.end))) {
    return 'Phòng đã có khách trong khoảng này. Hãy chọn phòng hoặc ngày khác.'
  }
  return ''
}

export function save(sample, change) {
  const list = load(sample)
  const current = list.find(row => row.code === change.code)
  if (change.code && !current) throw new Error('Đơn đã thay đổi. Hãy mở lại danh sách.')
  let next
  if (change.remove) {
    next = list.filter(row => row !== current)
  } else {
    const row = { ...current, ...change }
    const error = validate(row,list,current)
    if (error) throw new Error(error)
    row.total = nights(row.start,row.end)*roomFor(row.room).rate
    if (current) next = list.map(r => r === current ? row : r)
    else {
      row.code = 'NG-' + crypto.randomUUID().slice(0,8).toUpperCase()
      next = [row,...list]
    }
  }
  if (sample) localStorage.setItem(demoKey,JSON.stringify(next))
  else saveBookings(next)
}

export function monthStats(rows, day) {
  const start = firstOfMonth(day), end = monthAfter(day)
  let revenue = 0, count = 0
  for (const row of rows) {
    if (!overlap(row,start,end)) continue
    const used = nights(row.start < start ? start : row.start, row.end > end ? end : row.end)
    count += used
    revenue += used * roomFor(row.room).rate
  }
  return { revenue, count, percent: Math.round(count*100/(nights(start,end)*rooms.length)) }
}
