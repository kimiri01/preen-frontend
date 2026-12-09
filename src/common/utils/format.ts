import { parseKstDateTime } from '@/common/utils/date'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

function pad(value: number) {
  return String(value).padStart(2, '0')
}

/** 서버 금액(120000.00)을 `₩120,000`으로 표시한다. */
export function formatPrice(value: number): string {
  return `₩${Math.round(value).toLocaleString('ko-KR')}`
}

/** 환불 비율(0~1)을 `%`로 표시한다. */
export function formatRate(rate: number): string {
  return `${Math.round(rate * 100)}%`
}

/** `2026-11-20` → `11.20 (금)` */
export function formatShortDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  return `${pad(month)}.${pad(day)} (${WEEKDAYS[weekday]})`
}

/** `2026-11-20` → `2026.11.20` */
export function formatFullDate(iso: string): string {
  return iso.slice(0, 10).replaceAll('-', '.')
}

/** 서버 시각을 한국 시간으로 나눠 주는 포맷터 (브라우저 시간대와 상관없이 Asia/Seoul) */
const KST_DATE_TIME = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/**
 * 서버 시각 → 한국 시간 `2026.11.20 14:30`.
 * `+09:00`·`Z`(UTC)가 붙은 값은 한국 시간으로 바꾸고, 시간대가 없는 값은 한국 시간으로 본다.
 */
export function formatDateTime(value: string): string {
  const date = parseKstDateTime(value)
  if (Number.isNaN(date.getTime())) return ''
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    KST_DATE_TIME.formatToParts(date).find((item) => item.type === type)
      ?.value ?? ''
  return `${part('year')}.${part('month')}.${part('day')} ${part('hour')}:${part('minute')}`
}

/** `15:00:00` → `15:00` */
export function formatTime(value: string): string {
  return value.slice(0, 5)
}

/** 남은 시간(ms)을 `mm:ss`로 표시한다. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
}
