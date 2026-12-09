import { Link, useParams, useSearchParams } from 'react-router-dom'
import './payment-page.css'
import './payment-fail-page.css'

const cancellationCodes = new Set(['PAY_PROCESS_CANCELED', 'USER_CANCEL'])

export function PaymentFailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const canceled = cancellationCodes.has(searchParams.get('code') ?? '')
  const reason = searchParams.get('message')?.trim()
  const validId =
    id && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id))
  const title = canceled ? '결제 취소' : '결제 실패'

  return (
    <section
      className="payment-checkout"
      aria-labelledby="payment-fail-heading"
    >
      <header className="payment-checkout__header">
        <h1 id="payment-fail-heading">{title}</h1>
        <p>
          01 예약 정보 → <strong aria-current="step">02 결제</strong> → 03 예약
          확정
        </p>
      </header>

      <div className="payment-checkout__panel payment-failure">
        <span className="payment-failure__icon" aria-hidden="true">
          {canceled ? '×' : '!'}
        </span>
        <h2>{canceled ? '결제를 취소했어요' : '결제를 완료하지 못했어요'}</h2>
        <p>
          {canceled
            ? '결제 진행이 중단되어 예약이 확정되지 않았어요.'
            : reason || '카드 한도나 결제 정보를 확인한 뒤 다시 시도해 주세요.'}
        </p>
        <p>
          {canceled
            ? '예약을 계속하려면 결제를 다시 진행해 주세요. 객실과 요금은 달라질 수 있어요.'
            : '아직 예약이 확정되지 않았어요. 다시 결제할 때 객실과 요금을 확인해 주세요.'}
        </p>

        <div className="payment-failure__actions">
          <Link
            className="payment-checkout__button payment-failure__secondary"
            to={validId ? `/me/reservations/${id}` : '/me/reservations'}
          >
            {validId ? '예약 정보로 돌아가기' : '내 예약 목록'}
          </Link>
          {validId && (
            <Link
              className="payment-checkout__button"
              to={`/reservations/${id}/payment`}
              replace
            >
              {canceled ? '결제 계속하기' : '다시 결제하기'}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
