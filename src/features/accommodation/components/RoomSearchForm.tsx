import { useState, type FormEvent } from 'react'
import { addDays, nightsBetween, todayKst } from '@/common/utils/date'
import { useSearchConditions } from '@/features/accommodation/hooks/useSearchConditions'

/** 한 번에 조회할 수 있는 최대 박수 (백엔드 InventoryService.MAX_NIGHTS) */
const MAX_NIGHTS = 30
const GUEST_OPTIONS = Array.from({ length: 10 }, (_, i) => i + 1)

/**
 * 숙소 상세의 "숙박 일정과 인원" 선택 폼.
 * 입력 중에는 화면 안에서만 바꾸고, "가능 객실 확인"을 누르면 URL에 반영한다.
 */
export function RoomSearchForm() {
  const { conditions, update } = useSearchConditions()
  const today = todayKst()

  // URL에 값이 있으면 그 값으로, 없으면 오늘~내일 · 2명으로 시작
  const [checkIn, setCheckIn] = useState(conditions.checkIn ?? today)
  const [checkOut, setCheckOut] = useState(
    conditions.checkOut ?? addDays(conditions.checkIn ?? today, 1),
  )
  const [guestCount, setGuestCount] = useState(conditions.guestCount ?? 2)

  const nights = nightsBetween(checkIn, checkOut)
  const valid =
    checkIn >= today && nights >= 1 && nights <= MAX_NIGHTS

  // 체크인을 바꿔서 체크아웃이 맞지 않게 되면 다음 날로 맞춘다.
  const changeCheckIn = (value: string) => {
    setCheckIn(value)
    const gap = nightsBetween(value, checkOut)
    if (gap < 1 || gap > MAX_NIGHTS) setCheckOut(addDays(value, 1))
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!valid) return
    update({ checkIn, checkOut, guestCount })
  }

  return (
    <form className="stay-search" onSubmit={handleSubmit}>
      <div className="stay-search-head">
        <h2>숙박 일정과 인원을 선택하세요</h2>
        {valid && (
          <small className="muted">
            선택 일정 {nights}박 · 성인 {guestCount}명
          </small>
        )}
      </div>

      <div className="stay-search-fields">
        <label>
          <small className="muted">체크인</small>
          <input
            type="date"
            value={checkIn}
            min={today}
            onChange={(e) => changeCheckIn(e.target.value)}
            required
          />
        </label>
        <label>
          <small className="muted">체크아웃</small>
          <input
            type="date"
            value={checkOut}
            min={addDays(checkIn, 1)}
            max={addDays(checkIn, MAX_NIGHTS)}
            onChange={(e) => setCheckOut(e.target.value)}
            required
          />
        </label>
        <label>
          <small className="muted">인원</small>
          <select
            value={guestCount}
            onChange={(e) => setGuestCount(Number(e.target.value))}
          >
            {GUEST_OPTIONS.map((n) => (
              <option key={n} value={n}>
                성인 {n}명
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="stay-search-submit" disabled={!valid}>
          가능 객실 확인
        </button>
      </div>
    </form>
  )
}