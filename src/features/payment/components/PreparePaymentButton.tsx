interface PreparePaymentButtonProps {
  amount: number
  pending: boolean
  disabled?: boolean
  onPrepare: () => void
}

export function PreparePaymentButton({
  amount,
  pending,
  disabled = false,
  onPrepare,
}: PreparePaymentButtonProps) {
  return (
    <button
      className="payment-checkout__button"
      type="button"
      disabled={disabled || pending}
      onClick={onPrepare}
    >
      {pending
        ? '결제 요청 중…'
        : `${amount.toLocaleString('ko-KR')}원 결제하기`}
    </button>
  )
}
