import { useEffect, useRef, type ReactNode } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { getErrorMessage } from '@/common/http'
import { useLoginSession } from '@/features/auth/public'
import { paymentErrorMessages } from '@/features/payment/errorMessages'
import type { ConfirmPaymentRequest } from '@/features/payment/api/paymentApi'
import { useConfirmPayment } from '@/features/payment/hooks/useConfirmPayment'
import './payment-page.css'
import './payment-success-page.css'

export function PaymentSuccessPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { member } = useLoginSession()
  const reservationId = Number(id)
  const orderId = searchParams.get('orderId')
  const paymentKey = searchParams.get('paymentKey')
  const amountParam = searchParams.get('amount')
  const amount = Number(amountParam)

  const validReservationId =
    /^[1-9]\d*$/.test(id ?? '') && Number.isSafeInteger(reservationId)
  const validCallback =
    validReservationId &&
    orderId?.trim() &&
    paymentKey?.trim() &&
    /^[1-9]\d*$/.test(amountParam ?? '') &&
    Number.isSafeInteger(amount)

  if (validCallback && orderId && paymentKey) {
    return (
      <PaymentConfirmation
        key={JSON.stringify([
          member?.userId,
          reservationId,
          orderId,
          paymentKey,
          amount,
        ])}
        reservationId={reservationId}
        orderId={orderId}
        paymentKey={paymentKey}
        amount={amount}
      />
    )
  }

  return (
    <PaymentStatusLayout>
      <div>
        <div role="alert">
          <h2>결제 정보를 확인할 수 없어요.</h2>
          <p>필요한 결제 정보가 없거나 올바르지 않아요.</p>
        </div>
        <PaymentRecoveryLinks
          reservationId={validReservationId ? reservationId : undefined}
        />
      </div>
    </PaymentStatusLayout>
  )
}

function PaymentConfirmation({
  reservationId,
  orderId,
  paymentKey,
  amount,
}: ConfirmPaymentRequest & { reservationId: number }) {
  const { mutate, data, error, isError, isSuccess } = useConfirmPayment()
  const requested = useRef(false)

  useEffect(() => {
    if (requested.current) return
    requested.current = true
    mutate({ orderId, paymentKey, amount })
  }, [mutate, orderId, paymentKey, amount])

  const confirmed =
    isSuccess &&
    data?.reservationStatus === 'CONFIRMED' &&
    data.reservationId === reservationId &&
    data.orderId === orderId &&
    data.amount === amount

  if (confirmed) {
    return (
      <Navigate to={`/reservations/${data.reservationId}/complete`} replace />
    )
  }

  if (isError || isSuccess) {
    return (
      <PaymentStatusLayout>
        <div>
          <div role="alert">
            <h2>예약 확정 결과를 확인하지 못했어요.</h2>
            <p>
              {isError
                ? getErrorMessage(error, paymentErrorMessages)
                : '결제를 다시 시도하기 전에 예약 상태를 확인해 주세요.'}
            </p>
          </div>
          <PaymentRecoveryLinks reservationId={reservationId} />
        </div>
      </PaymentStatusLayout>
    )
  }

  return (
    <PaymentStatusLayout>
      <div role="status">
        <span className="payment-verification__spinner" aria-hidden="true" />
        <h2>결제를 확인하는 중…</h2>
        <p>결제 인증이 완료됐어요. 결제 승인 결과를 기다리고 있어요.</p>
      </div>
    </PaymentStatusLayout>
  )
}

function PaymentRecoveryLinks({ reservationId }: { reservationId?: number }) {
  return (
    <nav className="payment-verification__actions" aria-label="결제 후 이동">
      {reservationId !== undefined && (
        <>
          <Link to={`/me/reservations/${reservationId}`}>예약 상세</Link>
          <Link to={`/reservations/${reservationId}/payment`} replace>
            다시 결제하기
          </Link>
        </>
      )}
      <Link to="/me/reservations">내 예약 목록</Link>
    </nav>
  )
}

function PaymentStatusLayout({ children }: { children: ReactNode }) {
  return (
    <section
      className="payment-checkout"
      aria-labelledby="payment-status-heading"
    >
      <header className="payment-checkout__header">
        <h1 id="payment-status-heading">결제 확인</h1>
        <p>
          01 예약 정보 → <strong aria-current="step">02 결제</strong> → 03 예약
          확정
        </p>
      </header>

      <div className="payment-checkout__panel payment-verification">
        {children}
      </div>
    </section>
  )
}
