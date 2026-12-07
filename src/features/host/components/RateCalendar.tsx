import { addDays, monthRange, weekdayOf } from '@/common/utils/date'
import type { InventoryResponse, RoomResponse } from '@/features/host/types'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

const weekdayClass = (weekday: number) =>
  weekday === 6 ? 'is-sat' : weekday === 0 ? 'is-sun' : undefined

/** 한 객실의 한 달 요금·재고 달력. 날짜를 누르거나 드래그해서 고른다 */
export function RateCalendar({
  month,
  room,
  inventories,
  loading,
  today,
  isSelected,
  onPressDate,
  onEnterDate,
}: {
  /** YYYY-MM */
  month: string
  room: RoomResponse
  inventories: InventoryResponse[] | undefined
  loading: boolean
  today: string
  isSelected: (date: string) => boolean
  onPressDate: (date: string) => void
  onEnterDate: (date: string) => void
}) {
  const { first, daysInMonth } = monthRange(month)
  const dates = Array.from({ length: daysInMonth }, (_, index) =>
    addDays(first, index),
  )
  // 1일 앞은 요일만큼, 말일 뒤는 주가 끝날 때까지 빈칸으로 채운다
  const cells: (string | null)[] = [
    ...Array<null>(weekdayOf(first)).fill(null),
    ...dates,
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const byDate = new Map(inventories?.map((item) => [item.stayDate, item]))

  return (
    <div className="host-v2-cal">
      <div className="host-v2-cal-weekdays">
        {WEEKDAYS.map((label, weekday) => (
          <span key={label} className={weekdayClass(weekday)}>
            {label}
          </span>
        ))}
      </div>
      <div className="host-v2-cal-grid">
        {cells.map((date, index) => {
          if (date === null)
            return (
              <div
                key={`blank-${index}`}
                className="host-v2-cal-cell is-blank"
              />
            )

          const past = date < today
          const classes = ['host-v2-cal-cell']
          if (past) classes.push('is-past')
          if (room.status === 'INACTIVE') classes.push('is-inactive')
          if (isSelected(date)) classes.push('is-selected')

          return (
            <button
              key={date}
              type="button"
              className={classes.join(' ')}
              disabled={past}
              aria-pressed={isSelected(date)}
              onMouseDown={() => onPressDate(date)}
              onMouseEnter={() => onEnterDate(date)}
              // 키보드(Enter·Space)로 누를 때는 mousedown이 없으므로 click으로 고른다
              onClick={(event) => {
                if (event.detail === 0) onPressDate(date)
              }}
            >
              <span
                className={`host-v2-cal-day ${weekdayClass(weekdayOf(date)) ?? ''}`}
              >
                {Number(date.slice(8))}
              </span>
              <DayValue
                room={room}
                inventory={byDate.get(date)}
                loading={loading}
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DayValue({
  room,
  inventory,
  loading,
}: {
  room: RoomResponse
  inventory: InventoryResponse | undefined
  loading: boolean
}) {
  if (loading) return <small className="host-v2-muted">…</small>
  if (!inventory) return <small className="host-v2-muted">재고 없음</small>

  const soldOut = inventory.closed || inventory.remaining <= 0
  return (
    <>
      <small className="host-v2-cal-price">
        {inventory.price.toLocaleString('ko-KR')}
      </small>
      {room.status === 'INACTIVE' ? (
        <small className="host-v2-muted">판매 중지</small>
      ) : soldOut ? (
        <small className="is-danger">마감</small>
      ) : (
        <small className="is-ok">잔여 {inventory.remaining}실</small>
      )}
    </>
  )
}
