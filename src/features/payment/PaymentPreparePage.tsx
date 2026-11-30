
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  CheckoutLayout,
  ReservationSummaryCard,
} from '@/features/reservation/components/Checkout'
import {
  useReservation,
  useHoldRemaining,
  isHoldExpired,
} from '@/features/reservation/hooks/useReservations'
import { preparePayment } from './api'
import type { PaymentPrepareResponse } from './api'

export default function PaymentPreparePage() {
  const { id } = useParams<{ id: string }>()
  const parsedId = Number(id)

  const reservationId =
    Number.isSafeInteger(parsedId) && parsedId > 0
      ? parsedId
      : undefined

  const {
    data: reservation,
    isLoading,
    isError,
  } = useReservation(reservationId)

  const remaining = useHoldRemaining(reservation)

  const [payment, setPayment] =
    useState<PaymentPrepareResponse | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (reservationId === undefined) {
    return <p>올바르지 않은 예약 번호입니다.</p>
  }

  if (isLoading) {
    return <p>예약 정보를 불러오는 중입니다.</p>
  }

  if (isError || !reservation) {
    return <p>예약 정보를 불러올 수 없습니다.</p>
  }

  const expired =
    remaining === 0 || isHoldExpired(reservation)

  const canPrepare =
    reservation.status === 'PENDING' &&
    remaining !== null &&
    !expired

  const totalSeconds = Math.ceil((remaining ?? 0) / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  const handlePrepare = async () => {
    if (!canPrepare || loading || isHoldExpired(reservation)) {
      return
    }

    setLoading(true)
    setError('')
    setPayment(null)

    try {
      const result = await preparePayment(reservationId)
      setPayment(result)
    } catch {
      setError(
        '결제 준비에 실패했습니다. 예약 상태를 확인한 후 다시 시도해 주세요.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <CheckoutLayout
      title="결제"
      step={2}
      description="예약 정보를 확인하고 결제를 준비해 주세요."
      summary={
        <ReservationSummaryCard reservation={reservation} />
      }
    >
      <section>
        <h2>결제 준비</h2>

        <p>예약 번호: {reservation.reservationNo}</p>

        <p>
          결제 금액: {reservation.totalPrice.toLocaleString()}원
        </p>

        {remaining !== null && (
          <p>
            남은 결제 시간:{' '}
            <strong>
              {String(minutes).padStart(2, '0')}:
              {String(seconds).padStart(2, '0')}
            </strong>
          </p>
        )}

        {expired && (
          <p role="alert">결제 제한 시간이 만료되었습니다.</p>
        )}

        {reservation.status !== 'PENDING' && (
          <p role="alert">결제 가능한 예약 상태가 아닙니다.</p>
        )}

        <button
          type="button"
          onClick={handlePrepare}
          disabled={!canPrepare || loading || payment !== null}
        >
          {loading
            ? '결제 준비 중...'
            : payment
              ? '결제 준비 완료'
              : '결제 준비하기'}
        </button>

        {error && <p role="alert">{error}</p>}

        {payment && (
          <section>
            <h3>결제 준비 결과</h3>
            <p>주문번호: {payment.orderId}</p>
            <p>
              결제 금액: {payment.amount.toLocaleString()}원
            </p>
            <p>결제 상태: {payment.status}</p>
            <p>실제 결제 승인은 아직 진행되지 않았습니다.</p>
          </section>
        )}
      </section>
    </CheckoutLayout>
  )
}