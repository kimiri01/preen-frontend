import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { QueryPage } from '@/common/components/QueryPage'
import { NotFoundView } from '@/common/components/Screens'
import { EmptyState } from '@/common/components/StatusViews'
import { getErrorMessage } from '@/common/http'
import { useLoginSession } from '@/features/auth/public'
import { paymentErrorMessages } from '@/features/payment/errorMessages'
import { PreparePaymentButton } from '@/features/payment/components/PreparePaymentButton'
import { usePreparePayment } from '@/features/payment/hooks/usePreparePayment'
import { useTossPaymentWidgets } from '@/features/payment/hooks/useTossPaymentWidgets'

import {
  useReservation,
  useHoldRemaining,
  isHoldExpired,
  type Reservation,
} from '@/features/reservation/public'

import '@/features/payment/pages/payment-page.css'

const formatAmount = (amount: number) =>
  `${amount.toLocaleString('ko-KR')}원`

export function PaymentPage() {
  const { id } = useParams()
  const reservationId = Number(id)
  const { member } = useLoginSession()

  if (
    !/^[1-9]\d*$/.test(id ?? '') ||
    !Number.isSafeInteger(reservationId)
  ) {
    return <NotFoundView />
  }

  return (
    <PaymentCheckout
      key={`${member?.userId}:${reservationId}`}
      reservationId={reservationId}
    />
  )
}

function PaymentCheckout({
  reservationId,
}: {
  reservationId: number
}) {
  const reservationQuery = useReservation(reservationId)

  return (
    <QueryPage
      query={reservationQuery}
      loadingLabel="예약 정보를 불러오는 중…"
      notFound={
        <EmptyState
          title="예약 정보를 찾을 수 없어요."
          action={
            <Link to="/me/reservations">내 예약 목록</Link>
          }
        />
      }
    >
      {(reservation) => (
        <PaymentForm
          reservationId={reservationId}
          reservation={reservation}
        />
      )}
    </QueryPage>
  )
}

function PaymentForm({
  reservationId,
  reservation,
}: {
  reservationId: number
  reservation: Reservation
}) {
  const preparePayment = usePreparePayment()

  // PAY-001: 남은 결제 제한 시간 확인
  const remaining = useHoldRemaining(reservation)

  const hasValidDeadline =
    remaining !== null && Number.isFinite(remaining)

  const expired =
    remaining === 0 || isHoldExpired(reservation)

  const canPrepare =
    reservation.status === 'PENDING' &&
    hasValidDeadline &&
    !expired

  // PAY-001: 남은 시간을 분과 초로 변환
  const totalSeconds =
    remaining !== null && Number.isFinite(remaining)
      ? Math.ceil(remaining / 1000)
      : 0

  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  const remainingText =
    `${String(minutes).padStart(2, '0')}:` +
    `${String(seconds).padStart(2, '0')}`

  const {
    widgetsRef,
    ready,
    error: widgetError,
  } = useTossPaymentWidgets(
    canPrepare ? reservation.totalPrice : undefined,
  )

  const requestingRef = useRef(false)
  const [requesting, setRequesting] = useState(false)
  const [requestError, setRequestError] = useState('')

  const prepared = preparePayment.data

  const displayedAmount =
    prepared?.amount ?? reservation.totalPrice

  async function requestPayment() {
    // PAY-001: 만료된 예약의 결제 요청 방지
    if (!canPrepare || isHoldExpired(reservation)) {
      setRequestError(
        '결제 가능 시간이 지났거나 결제할 수 없는 예약입니다.',
      )
      return
    }

    const widgets = widgetsRef.current

    if (!widgets || requestingRef.current) return

    requestingRef.current = true
    setRequesting(true)
    setRequestError('')

    try {
      const order =
        await preparePayment.mutateAsync(reservationId)

      if (widgetsRef.current !== widgets) return

      // PAY-001: 결제 준비 응답 이후 만료 여부 재확인
      if (isHoldExpired(reservation)) {
        setRequestError('결제 제한 시간이 만료되었습니다.')
        return
      }

      await widgets.setAmount({
        currency: 'KRW',
        value: order.amount,
      })

      if (widgetsRef.current !== widgets) return

      if (order.amount !== displayedAmount) {
        setRequestError(
          '결제 금액이 변경됐어요. 금액을 확인한 뒤 다시 눌러 주세요.',
        )
        return
      }

      // PAY-001: 실제 결제 요청 직전 만료 여부 확인
      if (isHoldExpired(reservation)) {
        setRequestError('결제 제한 시간이 만료되었습니다.')
        return
      }

      const paymentPath =
        `/reservations/${reservationId}/payment`

      await widgets.requestPayment({
        orderId: order.orderId,
        orderName: order.orderName,
        successUrl: new URL(
          `${paymentPath}/success`,
          window.location.origin,
        ).href,
        failUrl: new URL(
          `${paymentPath}/fail`,
          window.location.origin,
        ).href,
      })
    } catch {
      if (widgetsRef.current === widgets) {
        setRequestError(
          '결제 요청을 진행하지 못했어요. 결제수단과 약관을 확인해 주세요.',
        )
      }
    } finally {
      requestingRef.current = false
      setRequesting(false)
    }
  }

  const deadline = reservation.holdExpiresAt

  const deadlineText = deadline
    ? deadline.replace('T', ' ').slice(0, 16)
    : null

  return (
    <section
      className="payment-checkout"
      aria-labelledby="payment-heading"
    >
      <header className="payment-checkout__header">
        <p>
          예약 정보 → <strong>결제</strong> → 예약 확정
        </p>

        <h1 id="payment-heading">결제하기</h1>
      </header>

      <div className="payment-checkout__grid">
        <section
          className="payment-checkout__panel"
          aria-labelledby="payment-prepare-heading"
        >
          <h2 id="payment-prepare-heading">결제 준비</h2>

          <p>예약 정보와 최종 금액을 확인해 주세요.</p>

          {deadlineText && (
            <p>결제 기한 {deadlineText}</p>
          )}

          {/* PAY-001: 실시간 남은 결제 시간 표시 */}
          {reservation.status === 'PENDING' &&
            hasValidDeadline && (
              <p className="payment-checkout__remaining">
                남은 결제 시간:{' '}
                <strong>{remainingText}</strong>
              </p>
            )}

          {/* PAY-001: 결제 시간 만료 안내 */}
          {expired && (
            <p role="alert">
              결제 제한 시간이 만료되었습니다.
              새로운 예약을 진행해 주세요.
            </p>
          )}

          {reservation.status === 'PENDING' &&
            !hasValidDeadline && (
              <p role="alert">
                결제 제한 시간을 확인할 수 없습니다.
              </p>
            )}

          {canPrepare ? (
            <>
              <div id="toss-payment-methods" />

              <div id="toss-payment-agreement" />

              {widgetError && (
                <p role="alert">{widgetError}</p>
              )}

              {!ready && !widgetError && (
                <p role="status">
                  결제수단을 불러오는 중…
                </p>
              )}

              <PreparePaymentButton
                amount={displayedAmount}
                pending={requesting}
                disabled={!ready || !canPrepare}
                onPrepare={() => void requestPayment()}
              />
            </>
          ) : (
            !expired &&
            reservation.status !== 'PENDING' && (
              <p role="status">
                현재 상태에서는 결제를 진행할 수 없어요.
              </p>
            )
          )}

          {preparePayment.isError && (
            <p role="alert">
              {getErrorMessage(
                preparePayment.error,
                paymentErrorMessages,
              )}
            </p>
          )}

          {!preparePayment.isError && requestError && (
            <p role="alert">{requestError}</p>
          )}

          {prepared && (
            <div
              role="status"
              className="payment-checkout__result"
            >
              <strong>결제 준비가 완료됐어요.</strong>

              <dl>
                <div>
                  <dt>주문번호</dt>
                  <dd>{prepared.orderId}</dd>
                </div>

                <div>
                  <dt>주문명</dt>
                  <dd>{prepared.orderName}</dd>
                </div>

                <div>
                  <dt>결제 금액</dt>
                  <dd>{formatAmount(prepared.amount)}</dd>
                </div>
              </dl>
            </div>
          )}
        </section>

        <aside
          className="payment-checkout__panel payment-checkout__summary"
          aria-label="예약 요약"
        >
          <h2>{reservation.accommodationName}</h2>

          <p>{reservation.roomName}</p>

          <dl>
            <div>
              <dt>체크인</dt>
              <dd>{reservation.checkIn}</dd>
            </div>

            <div>
              <dt>체크아웃</dt>
              <dd>{reservation.checkOut}</dd>
            </div>

            <div>
              <dt>인원</dt>
              <dd>{reservation.guestCount}명</dd>
            </div>

            <div>
              <dt>총 결제 금액</dt>
              <dd>
                <strong>
                  {formatAmount(displayedAmount)}
                </strong>
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  )
}
