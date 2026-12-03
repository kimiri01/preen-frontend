import {
  ANONYMOUS,
  loadTossPayments,
  type TossPaymentsWidgets,
} from '@tosspayments/tosspayments-sdk'
import { useEffect, useRef, useState } from 'react'

const clientKey = import.meta.env.VITE_TOSS_WIDGET_CLIENT_KEY?.trim()
let widgetTask: Promise<void> = Promise.resolve()

export function useTossPaymentWidgets(amount: number | undefined) {
  const widgetsRef = useRef<TossPaymentsWidgets | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setReady(false)
    setError('')
    if (amount === undefined) return
    if (!clientKey) {
      setError('토스페이먼츠 결제 위젯 클라이언트 키를 설정해 주세요.')
      return
    }

    let active = true
    const rendered: { destroy: () => Promise<void> }[] = []

    widgetTask = widgetTask.then(async () => {
      if (!active) return
      try {
        const tossPayments = await loadTossPayments(clientKey)
        if (!active) return
        const widgets = tossPayments.widgets({ customerKey: ANONYMOUS })
        await widgets.setAmount({ currency: 'KRW', value: amount })
        if (!active) return

        rendered.push(
          await widgets.renderPaymentMethods({
            selector: '#toss-payment-methods',
          }),
        )
        if (!active) return
        rendered.push(
          await widgets.renderAgreement({
            selector: '#toss-payment-agreement',
          }),
        )
        if (!active) return

        widgetsRef.current = widgets
        setReady(true)
      } catch {
        if (active)
          setError(
            '결제수단을 불러오지 못했어요. 새로고침 후 다시 시도해 주세요.',
          )
      }
    })

    return () => {
      active = false
      widgetsRef.current = null
      widgetTask = widgetTask.then(async () => {
        await Promise.allSettled(rendered.map((widget) => widget.destroy()))
      })
    }
  }, [amount])

  return { widgetsRef, ready, error }
}
