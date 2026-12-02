export const PAYMENT_ERROR = {
  TOSS_REJECTED: 'PAYMENT_TOSS_REJECTED',
  TOSS_RESULT_UNAVAILABLE: 'PAYMENT_TOSS_RESULT_UNAVAILABLE',
  TOSS_TEST_KEY_REQUIRED: 'PAYMENT_TOSS_TEST_KEY_REQUIRED',
} as const

export const paymentErrorMessages: Record<string, string> = {
  [PAYMENT_ERROR.TOSS_REJECTED]:
    '결제 승인이 거절됐어요. 결제수단 정보를 확인해 주세요.',
  [PAYMENT_ERROR.TOSS_RESULT_UNAVAILABLE]:
    '결제 승인 결과를 확인하지 못했어요. 다시 결제하기 전에 예약 상태를 확인해 주세요.',
  [PAYMENT_ERROR.TOSS_TEST_KEY_REQUIRED]:
    '현재 결제 서비스를 이용할 수 없어요. 잠시 후 다시 시도해 주세요.',
}
