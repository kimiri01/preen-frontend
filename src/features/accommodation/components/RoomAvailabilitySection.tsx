import { Link } from 'react-router-dom'
import { AsyncView } from '@/common/components/StatusViews'
import { formatPrice } from '@/common/utils/format'
import { useRoomAvailability } from '@/features/accommodation/hooks/useRoomAvailability'

interface Props {
  accommodationId: number
  checkIn?: string
  checkOut?: string
  guestCount?: number
}

/** 예약 화면으로 넘길 주소. ReservationNewPage가 읽는 쿼리 이름과 맞춘다. */
function reservationPath(params: {
  accommodationId: number
  roomId: number
  checkIn: string
  checkOut: string
  guestCount: number
}) {
  const query = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)]),
  )
  return `/reservations/new?${query}`
}

/** 숙소 상세의 "객실 선택" 섹션. 고른 기간의 객실별 예약 가능 여부·요금을 보여 준다. */
export function RoomAvailabilitySection({
  accommodationId,
  checkIn,
  checkOut,
  guestCount,
}: Props) {
  const query = useRoomAvailability(accommodationId, checkIn, checkOut)
  const hasDates = !!checkIn && !!checkOut && checkOut > checkIn

  return (
    <section
      className="stay-detail-section"
      aria-labelledby="stay-detail-room-title"
    >
      <h2 id="stay-detail-room-title">객실 선택</h2>

      {!hasDates ? (
        <p className="muted">날짜를 선택하면 예약 가능한 객실을 보여 드려요.</p>
      ) : (
        <AsyncView
          isPending={query.isPending}
          isError={query.isError}
          error={query.error}
          onRetry={() => void query.refetch()}
          isEmpty={query.data?.rooms.length === 0}
          empty={<p className="muted">예약 가능한 객실이 없습니다.</p>}
          loadingLabel="객실 정보를 불러오는 중입니다"
        >
          <ul className="stay-detail-rooms">
            {query.data?.rooms.map((room) => {
              const guests = guestCount ?? room.capacity
              const overCapacity = guests > room.maxCapacity
              const canReserve =
                room.available && room.totalPrice != null && !overCapacity

              return (
                <li key={room.roomId} className="stay-detail-room">
                  <div>
                    <strong>{room.roomName}</strong>
                    <small className="muted">
                      기준 {room.capacity}명 · 최대 {room.maxCapacity}명
                    </small>
                  </div>

                  {canReserve ? (
                    <div className="stay-detail-room-price">
                      <span>
                        {query.data.nights}박 {formatPrice(room.totalPrice!)}
                      </span>
                      <small className="muted">{room.remainingRooms}개 남음</small>
                      <Link
                        className="btn"
                        to={reservationPath({
                          accommodationId,
                          roomId: room.roomId,
                          checkIn: checkIn!,
                          checkOut: checkOut!,
                          guestCount: guests,
                        })}
                      >
                        예약하기
                      </Link>
                    </div>
                  ) : (
                    <span className="muted">
                      {overCapacity
                        ? `최대 ${room.maxCapacity}명까지 예약할 수 있어요`
                        : '선택한 날짜에 예약할 수 없어요'}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </AsyncView>
      )}
    </section>
  )


}
