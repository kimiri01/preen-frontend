import { Link } from 'react-router-dom'
import { formatPrice, formatShortDate } from '@/common/utils/format'
import { nightsBetween } from '@/common/utils/date'
import { useAccommodationDetail } from '@/features/accommodation/public'
import { ReservationSummaryCard } from '@/features/reservation/components/Checkout'
import type { Reservation } from '@/features/reservation/types'
import { ReservationReviewSection } from '@/features/review/public'

/** 이용 완료 예약 상세 (Must 21). 예약 정보와 음악 리뷰 영역(리뷰 남기기 / 내가 남긴 리뷰)을 보여 준다. */
export function CompletedReservationDetailView({
  reservation,
}: {
  reservation: Reservation
}) {
  // 숙소 상세 (체크아웃 시각)
  const accomDetail = useAccommodationDetail(reservation.accommodationId)
  const checkOutTime = accomDetail.data?.checkOutTime?.slice(0, 5) ?? '11:00'
  const nights = nightsBetween(reservation.checkIn, reservation.checkOut)

  return (
    <div className="reservation-detail-page">
      {/* 2. 본문 2단 영역 (좌측 상세 + 우측 요약 카드) */}
      <div className="reservation-detail-body">
        <div className="reservation-detail-main">
          {/* 시스템 자동 전환 배너 */}
          <div className="checkout-note" style={{ width: '100%', margin: 0 }}>
            <strong style={{ color: '#4D7764' }}>
              시스템 자동 전환 · 예약 확정 → 이용 완료
            </strong>
            <p
              style={{
                color: '#7B828A',
                fontSize: '13px',
                lineHeight: '22px',
                margin: 0,
              }}
            >
              숙소 현지 체크아웃 예정 시각 {reservation.checkOut} {checkOutTime}{' '}
              (Asia/Seoul)이 지나면 시스템이 자동으로 이용 완료 처리합니다. 취소
              예약은 대상에서 제외합니다.
            </p>
          </div>

          {/* 이용 완료 뱃지 & 숙소명 */}
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            <div>
              <span
                className="badge badge-ok"
                style={{ padding: '6px 10px', fontSize: '12px' }}
              >
                이용 완료
              </span>
            </div>
            <h3 className="detail-accommodation-title" style={{ margin: 0 }}>
              {reservation.accommodationName} · {reservation.roomName}
            </h3>
          </div>

          {/* 예약 정보 행 */}
          <div className="detail-rows">
            <div>
              <span>예약번호</span>
              <strong>{reservation.reservationNo}</strong>
            </div>
            <div>
              <span>숙박 일정</span>
              <strong>
                {formatShortDate(reservation.checkIn)} —{' '}
                {formatShortDate(reservation.checkOut)} · {nights}박
              </strong>
            </div>
            <div>
              <span>예약자 · 인원</span>
              <strong>
                {reservation.guestName} · 성인 {reservation.guestCount}명
              </strong>
            </div>
            <div>
              <span>결제 금액</span>
              <strong>{formatPrice(reservation.totalPrice)}</strong>
            </div>
            <div>
              <span>취소 가능 여부</span>
              <strong>이용 완료 · 취소 불가</strong>
            </div>
          </div>

          <hr className="detail-divider" />

          {/* 음악 리뷰: 아직 없으면 리뷰 남기기, 남겼으면 내가 남긴 리뷰 */}
          <ReservationReviewSection reservation={reservation} />

          {/* 관리 버튼 */}
          <div
            className="actions"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: '4px',
            }}
          >
            <Link
              className="btn"
              to={`/accommodations/${reservation.accommodationId}`}
              style={{
                border: '1px solid var(--border)',
                padding: '12px 22px',
                borderRadius: '7px',
                backgroundColor: '#fff',
                textDecoration: 'none',
                color: 'var(--text)',
              }}
            >
              숙소 상세 보기
            </Link>
            <Link
              className="btn"
              to="/me/reservations"
              style={{
                border: '1px solid var(--border)',
                padding: '12px 22px',
                borderRadius: '7px',
                backgroundColor: '#fff',
                textDecoration: 'none',
                color: 'var(--text)',
              }}
            >
              목록으로
            </Link>
          </div>
        </div>

        {/* 우측 숙소 요약 카드 재사용 */}
        <ReservationSummaryCard reservation={reservation} />
      </div>
    </div>
  )
}
