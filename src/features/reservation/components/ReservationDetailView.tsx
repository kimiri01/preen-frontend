import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '@/common/http'
import { todayKst } from '@/common/utils/date'
import {
  formatDateTime,
  formatFullDate,
  formatPrice,
  formatRate,
  formatShortDate,
} from '@/common/utils/format'
import {
  RefundPolicyTable,
  useAccommodationDetail,
} from '@/features/accommodation/public'
import { ReservationSummaryCard } from '@/features/reservation/components/Checkout'
import { ConfirmDialog } from '@/features/reservation/components/Dialog'
import { HoldCountdown } from '@/features/reservation/components/ReservationParts'
import { reservationErrorMessages } from '@/features/reservation/errorMessages'
import {
  isHoldExpired,
  useCancelReservation,
  useHoldRemaining,
} from '@/features/reservation/hooks/useReservations'
import type { RefundStatus, Reservation } from '@/features/reservation/types'

const REFUND_STATUS_LABEL: Record<RefundStatus, string> = {
  REQUESTED: '환불 처리 중',
  COMPLETED: '환불 완료',
  FAILED: '환불 실패',
}

/** 백엔드 CancelRequest.reason 최대 길이 (토스 취소 사유 제한) */
const CANCEL_REASON_MAX_LENGTH = 200

function fullDateWithWeekdayAndTime(iso: string, time: string = '15:00') {
  if (!iso) return ''
  const dateStr = `${formatFullDate(iso)} ${formatShortDate(iso).slice(6)}`
  return `${dateStr} ${time}`
}

/** 예약 상세 (Must 20): 결제 대기·예약 확정·취소된 예약. 결제 대기 남은 시간, 예약 취소, 환불 안내를 다룬다. */
export function ReservationDetailView({
  reservation,
  refetch,
}: {
  reservation: Reservation
  refetch: () => Promise<unknown>
}) {
  const remaining = useHoldRemaining(reservation)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const cancelReservation = useCancelReservation()
  const cancelling = cancelReservation.isPending
  // 취소 응답은 환불 내역이 담긴 예약이다. 상세를 다시 불러오기 전에도 환불 내역을 바로 보여 준다.
  const [cancelled, setCancelled] = useState<Reservation | null>(null)
  const [cancelError, setCancelError] = useState('')
  const [cancelReason, setCancelReason] = useState('')
  const refund = reservation.refund ?? cancelled?.refund
  const expired = remaining === 0

  // 숙소 상세 mock (체크인/아웃 시각, 주소, 이미지 등)
  const accomDetail = useAccommodationDetail(reservation.accommodationId)

  // 제한 시간이 끝나면 예약을 다시 조회한다.
  useEffect(() => {
    if (expired) void refetch()
  }, [expired, refetch])

  const wasPaid = reservation.status === 'CONFIRMED'
  const isExpired = isHoldExpired(reservation)
  const refundRate =
    refund && reservation.totalPrice > 0
      ? refund.refundAmount / reservation.totalPrice
      : 0
  // 환불율 0% 취소: 토스 결제는 취소하지 않고 전액이 위약금으로 남는다
  const hasRefund = (refund?.refundAmount ?? 0) > 0

  let paymentText = '카드 결제 완료'
  if (reservation.status === 'PENDING') {
    paymentText = '결제 대기'
  } else if (reservation.status === 'CANCELLED') {
    if (!refund) {
      paymentText = '결제 전 취소'
    } else if (refund.refundAmount === 0) {
      // 환불율 0% 시점 취소: 토스 결제는 취소하지 않고 전액이 위약금으로 남는다
      paymentText = '환불 없음'
    } else {
      paymentText = '결제 취소'
    }
  }

  // 백엔드 Reservation.isCancellable()과 같은 기준: 한국 시간으로 체크인 전날까지만 취소할 수 있다.
  // checkIn은 YYYY-MM-DD라 문자열 비교로 날짜 순서를 알 수 있다.
  const beforeCheckIn = todayKst() < reservation.checkIn
  const cancellable =
    beforeCheckIn &&
    (reservation.status === 'CONFIRMED' ||
      (reservation.status === 'PENDING' && !isExpired))
  const checkInDayReached = reservation.status === 'CONFIRMED' && !beforeCheckIn

  const checkInTime = accomDetail.data?.checkInTime?.slice(0, 5) ?? '15:00'
  const checkOutTime = accomDetail.data?.checkOutTime?.slice(0, 5) ?? '11:00'

  // 상태 텍스트 & 색상 매핑
  let statusText = '예약 확정'
  let statusColor = '#4D7764'
  if (reservation.status === 'CONFIRMED') {
    statusText = '예약 확정'
    statusColor = '#4D7764'
  } else if (reservation.status === 'COMPLETED') {
    statusText = '이용 완료'
    statusColor = 'var(--text, #30363d)'
  } else if (reservation.status === 'CANCELLED') {
    statusText = '예약 취소됨'
    statusColor = '#c5221f'
  } else if (reservation.status === 'PENDING') {
    if (isExpired) {
      statusText = '결제 시간 만료'
      statusColor = '#c5221f'
    } else {
      statusText = '결제 대기'
      statusColor = '#b06000'
    }
  }

  const openCancelDialog = () => {
    setCancelReason('')
    setConfirmOpen(true)
  }

  const handleCancel = () => {
    setCancelError('')
    cancelReservation.mutate(
      {
        id: reservation.id,
        accommodationId: reservation.accommodationId,
        reason: cancelReason,
      },
      {
        // 성공 안내는 아래 "환불 안내" 박스와 바뀐 예약 상태가 대신한다.
        onSuccess: (result) => setCancelled(result),
        onError: (error) => {
          setCancelError(getErrorMessage(error, reservationErrorMessages))
          void refetch()
        },
        onSettled: () => setConfirmOpen(false),
      },
    )
  }

  return (
    <div className="reservation-detail-page">
      {/* 2. 본문 2단 영역 (좌측 상세 + 우측 요약 카드) */}
      <div className="reservation-detail-body">
        <div className="reservation-detail-main">
          {/* 상태 텍스트 */}
          <div className="detail-status-text" style={{ color: statusColor }}>
            {statusText}
          </div>

          {/* 결제 대기 카운트다운 */}
          {reservation.status === 'PENDING' && remaining !== null && (
            <HoldCountdown remaining={remaining} />
          )}

          {/* 숙소명 & 객실명 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 className="detail-accommodation-title">
              {reservation.accommodationName} · {reservation.roomName}
            </h3>
            <p className="detail-address">
              {accomDetail.data?.address ?? '주소 정보 확인 중'} · 숙소 연락처
              064-000-0000
            </p>
          </div>

          <hr className="detail-divider" />

          {/* 환불 내역 (결제된 예약을 취소한 뒤) */}
          {refund && (
            <section className="checkout-note" role="status">
              <strong style={{ fontSize: '17px' }}>환불 내역</strong>
              <div
                className="price-row"
                style={{ display: 'flex', justifyContent: 'space-between' }}
              >
                <span>환불 비율</span>
                <span>{formatRate(refundRate)}</span>
              </div>
              <div
                className="price-row"
                style={{ display: 'flex', justifyContent: 'space-between' }}
              >
                <span>환불 금액</span>
                <strong>{formatPrice(refund.refundAmount)}</strong>
              </div>
              <div
                className="price-row"
                style={{ display: 'flex', justifyContent: 'space-between' }}
              >
                <span>위약금</span>
                <span>{formatPrice(refund.penaltyAmount)}</span>
              </div>
              <div
                className="price-row"
                style={{ display: 'flex', justifyContent: 'space-between' }}
              >
                <span>상태</span>
                <span>
                  {hasRefund ? REFUND_STATUS_LABEL[refund.status] : '환불 없음'}
                  {hasRefund &&
                    refund.refundedAt &&
                    ` · ${formatDateTime(refund.refundedAt)}`}
                </span>
              </div>
              <small className="muted">
                {!hasRefund
                  ? '환불 정책에 따라 위약금 100%가 적용되어 환불 금액이 없습니다.'
                  : refund.status === 'FAILED'
                    ? '환불 처리에 실패했습니다. 고객센터로 문의해 주세요.'
                    : '환불 금액은 결제한 수단으로 돌려드립니다.'}
              </small>
            </section>
          )}

          {/* 예약 정보 행 (양 끝 정렬) */}
          <div className="detail-rows">
            <div>
              <span>체크인</span>
              <strong>
                {fullDateWithWeekdayAndTime(reservation.checkIn, checkInTime)}
              </strong>
            </div>
            <div>
              <span>체크아웃</span>
              <strong>
                {fullDateWithWeekdayAndTime(reservation.checkOut, checkOutTime)}
              </strong>
            </div>
            <div>
              <span>예약 인원</span>
              <strong>성인 {reservation.guestCount}명</strong>
            </div>
            <div>
              <span>예약자</span>
              <strong>
                {reservation.guestName}
                {reservation.guestPhone && ` · ${reservation.guestPhone}`}
              </strong>
            </div>
            <div>
              <span>결제 금액</span>
              <strong>
                {formatPrice(reservation.totalPrice)} · {paymentText}
              </strong>
            </div>
          </div>

          <hr className="detail-divider" />

          {/* 취소 및 환불 안내 */}
          <div className="refund-section">
            <h4>취소 및 환불 안내</h4>
            {/* 예약 때 저장한 환불정책의 실제 규칙을 보여 준다 (설명이 없을 수 있다) */}
            <RefundPolicyTable
              policyText={reservation.refundPolicy?.policyText}
              rules={reservation.refundPolicy?.rules}
            />
            <p>이후 취소 시 숙소 규정에 따른 취소 수수료가 발생합니다.</p>
            {checkInDayReached && (
              <p>체크인 당일부터는 예약을 취소할 수 없습니다.</p>
            )}
          </div>

          {/* 예약 취소 실패 안내 */}
          {cancelError && (
            <p className="form-error" role="alert">
              {cancelError}
            </p>
          )}

          {/* 관리 버튼 */}
          <div
            className="actions"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}
          >
            {cancellable && (
              <button
                type="button"
                className="btn"
                style={{
                  border: '1px solid var(--border)',
                  padding: '12px 22px',
                  borderRadius: '7px',
                  backgroundColor: '#fff',
                }}
                onClick={openCancelDialog}
              >
                예약 취소
              </button>
            )}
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
            {reservation.status === 'PENDING' && !isExpired && (
              <Link
                className="btn btn-primary"
                to={`/reservations/${reservation.id}/payment`}
                style={{
                  padding: '12px 22px',
                  borderRadius: '7px',
                  textDecoration: 'none',
                }}
              >
                결제하기
              </Link>
            )}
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

          {/* 시안 연녹색 안내 상자 1: 음악 리뷰 안내 */}
          <div className="checkout-note" style={{ width: '100%' }}>
            <strong>음악 리뷰는 이용 완료 후 등록할 수 있어요</strong>
            <p>
              본인의 이용 완료 예약에서만 음악 리뷰를 등록할 수 있습니다.
              Spotify 한 곡과 1~5점 별점을 함께 선택해요.
            </p>
          </div>

          {/* 시안 연녹색 안내 상자 2: 자동 이용 완료 안내 */}
          <div className="checkout-note" style={{ width: '100%' }}>
            <strong>예약 확정 → 시스템 자동 이용 완료</strong>
            <p>
              숙소 현지 체크아웃 예정 시각 {reservation.checkOut} {checkOutTime}{' '}
              (Asia/Seoul)이 지나면 시스템이 이용 완료로 전환합니다.
            </p>
          </div>
        </div>

        {/* 3. 우측 숙소 요약 카드 재사용 */}
        <ReservationSummaryCard reservation={reservation} />
      </div>

      {/* 예약 취소 확인 다이얼로그 */}
      <ConfirmDialog
        open={confirmOpen}
        title="예약을 취소할까요?"
        confirmLabel="예약 취소"
        cancelLabel="닫기"
        danger
        pending={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setConfirmOpen(false)}
      >
        <div className="stack">
          {wasPaid ? (
            <>
              <span>
                취소 시점에 따라 환불정책이 적용됩니다. 취소 후에는 되돌릴 수
                없습니다.
              </span>
              <RefundPolicyTable
                policyText={reservation.refundPolicy?.policyText}
                rules={reservation.refundPolicy?.rules}
              />
            </>
          ) : (
            <span>결제 전 예약이라 환불 없이 바로 취소됩니다.</span>
          )}
          <label
            htmlFor="cancel-reason"
            style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}
          >
            <span>취소 사유 (선택)</span>
            <textarea
              id="cancel-reason"
              value={cancelReason}
              onChange={(event) => setCancelReason(event.target.value)}
              maxLength={CANCEL_REASON_MAX_LENGTH}
              rows={3}
              placeholder="예: 일정 변경"
              disabled={cancelling}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid var(--border)',
                borderRadius: '7px',
                font: 'inherit',
                resize: 'vertical',
              }}
            />
            <small className="muted" style={{ alignSelf: 'flex-end' }}>
              {cancelReason.length}/{CANCEL_REASON_MAX_LENGTH}
            </small>
          </label>
        </div>
      </ConfirmDialog>
    </div>
  )
}
