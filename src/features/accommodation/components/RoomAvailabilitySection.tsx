import { Link } from 'react-router-dom'
import { AsyncView } from '@/common/components/StatusViews'
import {
  formatPrice,
  formatFullDate,
  formatShortDate,
} from '@/common/utils/format'

import { nightsBetween } from '@/common/utils/date'
import { useRoomAvailability } from '@/features/accommodation/hooks/useRoomAvailability'
import { estimateExtraPersonFee } from '@/features/accommodation/utils/estimateExtraPersonFee'
import {
  getImageSrc,
  handleImageError,
} from '@/features/accommodation/utils/imageFallback'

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
      id="stay-rooms"
      className="stay-detail-section"
      aria-labelledby="stay-detail-room-title"
    >
      <div className="stay-rooms-head">
        <h2 id="stay-detail-room-title">객실별 가격 · 예약 가능 여부</h2>
        {hasDates && (
          <small className="muted">
            {formatFullDate(checkIn!)} —{' '}
            {formatShortDate(checkOut!).slice(0, 5)} ·{' '}
            {nightsBetween(checkIn!, checkOut!)}박 · 성인 {guestCount ?? 2}명
          </small>
        )}
      </div>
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
              const nights = query.data.nights
              const extraFee = estimateExtraPersonFee(guests, room, nights)
              // 예약 가능하면 실제 기간 요금의 1박 평균, 아니면 기본 요금
              const perNight =
                room.totalPrice != null
                  ? Math.round((room.totalPrice + extraFee) / nights)
                  : room.nightlyPrice
              return (
                <li key={room.roomId} className="stay-room">
                  <img
                    className="stay-room-photo"
                    src={getImageSrc(room.imageUrl ?? undefined)}
                    alt={`${room.roomName} 사진`}
                    loading="lazy"
                    width={128}
                    height={84}
                    onError={handleImageError}
                  />

                  <div className="stay-room-info">
                    <strong>{room.roomName}</strong>
                    <small className="muted">
                      기준 {room.capacity}인 · 최대 {room.maxCapacity}인
                    </small>
                    {canReserve ? (
                      <small className="stay-room-open">
                        예약 가능 · 잔여 {room.remainingRooms}실
                      </small>
                    ) : (
                      <small className="muted">
                        {overCapacity
                          ? `최대 ${room.maxCapacity}인까지 예약 가능`
                          : '선택 날짜 예약 마감'}
                      </small>
                    )}
                  </div>

                  <div className="stay-room-price">
                    <span>{formatPrice(perNight)} / 1박</span>
                    {canReserve && (
                      <small className="muted">
                        총 {formatPrice(room.totalPrice! + extraFee)}
                        {extraFee > 0 &&
                          ` · 추가 인원 ${formatPrice(extraFee)} 포함`}
                      </small>
                    )}
                    {canReserve ? (
                      <Link
                        className="stay-room-btn"
                        to={reservationPath({
                          accommodationId,
                          roomId: room.roomId,
                          checkIn: checkIn!,
                          checkOut: checkOut!,
                          guestCount: guests,
                        })}
                      >
                        객실 예약
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="stay-room-btn stay-room-btn-closed"
                        disabled
                      >
                        예약 마감
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </AsyncView>
      )}
    </section>
  )
}
