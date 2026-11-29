interface PreparePaymentButtonProps {
  amount: number
  pending: boolean
  onPrepare: () => void
}

export function PreparePaymentButton({
  amount,
  pending,
  onPrepare,
}: PreparePaymentButtonProps) {
  return (
    <button
      className="payment-checkout__button"
      type="button"
      disabled={pending}
      onClick={onPrepare}
    >
      {pending
        ? '결제 준비 중…'
        : `${amount.toLocaleString('ko-KR')}원 결제하기`}
    </button>
  )
}
