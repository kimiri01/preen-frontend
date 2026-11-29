import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useLoginSession } from '@/features/auth/public'
import type { ConfirmPaymentRequest } from '@/features/payment/api/paymentApi'
import { useConfirmPayment } from '@/features/payment/hooks/useConfirmPayment'
import './payment-page.css'
import './payment-success-page.css'

export function PaymentSuccessPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { member, restoring } = useLoginSession()
  const reservationId = Number(id)
  const orderId = searchParams.get('orderId')
  const paymentKey = searchParams.get('paymentKey')
  const amountParam = searchParams.get('amount')
  const amount = Number(amountParam)

  const validCallback =
    /^[1-9]\d*$/.test(id ?? '') &&
    Number.isSafeInteger(reservationId) &&
    orderId?.trim() &&
    paymentKey?.trim() &&
    /^[1-9]\d*$/.test(amountParam ?? '') &&
    Number.isSafeInteger(amount)

  if (validCallback && orderId && paymentKey && !restoring && member) {
    return (
      <PaymentConfirmation
        key={JSON.stringify([
          member.userId,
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
      {!validCallback ? (
        <div role="alert">
          <h2>결제 정보를 확인할 수 없어요.</h2>
          <p>필요한 결제 정보가 없거나 올바르지 않아요.</p>
        </div>
      ) : restoring ? (
        <p role="status">로그인 정보를 확인하는 중…</p>
      ) : (
        <div>
          <h2>로그인이 필요해요.</h2>
          <p>로그인한 뒤 이 결제 확인 주소를 다시 열어 주세요.</p>
          <Link to="/login">로그인</Link>
        </div>
      )}
    </PaymentStatusLayout>
  )
}

function PaymentConfirmation({
  reservationId,
  orderId,
  paymentKey,
  amount,
}: ConfirmPaymentRequest & { reservationId: number }) {
  const { mutate, data, isError, isSuccess } = useConfirmPayment()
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
      <PaymentStatusLayout confirmed>
        <div role="status">
          <h2>예약이 확정되었습니다.</h2>
          <p>결제 금액 {data.amount.toLocaleString('ko-KR')}원</p>
        </div>
      </PaymentStatusLayout>
    )
  }

  if (isError || isSuccess) {
    return (
      <PaymentStatusLayout>
        <div role="alert">
          <h2>예약 확정 결과를 확인하지 못했어요.</h2>
          <p>결제를 다시 시도하기 전에 예약 상태를 확인해 주세요.</p>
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

function PaymentStatusLayout({
  children,
  confirmed = false,
}: {
  children: ReactNode
  confirmed?: boolean
}) {
  return (
    <section
      className="payment-checkout"
      aria-labelledby="payment-status-heading"
    >
      <header className="payment-checkout__header">
        <h1 id="payment-status-heading">
          {confirmed ? '예약 완료' : '결제 확인'}
        </h1>
        <p>
          01 예약 정보 →{' '}
          {confirmed ? (
            <>
              02 결제 → <strong aria-current="step">03 예약 확정</strong>
            </>
          ) : (
            <>
              <strong aria-current="step">02 결제</strong> → 03 예약 확정
            </>
          )}
        </p>
      </header>

      <div className="payment-checkout__panel payment-verification">
        {children}
      </div>
    </section>
  )
}
