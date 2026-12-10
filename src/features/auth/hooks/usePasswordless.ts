import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isErrorCode } from '@/common/http'
import { passwordlessApi } from '@/features/auth/api/passwordless'
import { AUTH_ERROR } from '@/features/auth/errorMessages'
import {
  clearLoginSession,
  restoreLogin,
  signInWithAccessToken,
  useLoginSession,
} from '@/features/auth/hooks/useLoginSession'
import { authKeys } from '@/features/auth/queryKeys'
import type { PasswordlessLoginRequest } from '@/features/auth/types'

/** 인증 서버 안내: 등록·로그인 완료 여부는 1~2초 간격 폴링으로 확인한다 */
export const PASSWORDLESS_POLL_INTERVAL_MS = 1500

/** expiresAt(ms)까지 남은 초. expiresAt이 없으면 0 */
export function useRemainingSeconds(expiresAt: number | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (expiresAt === null) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [expiresAt])
  if (expiresAt === null) return 0
  return Math.max(0, Math.ceil((expiresAt - now) / 1000))
}

/**
 * 로그인한 회원의 앱 승인 로그인 등록 여부.
 * polling이면 등록이 확인될 때까지 1.5초마다 다시 확인한다 (QR 스캔 대기).
 */
export function usePasswordlessStatus(polling = false) {
  const { member } = useLoginSession()
  const userId = member?.userId ?? null
  return useQuery({
    queryKey: authKeys.passwordlessStatus(userId ?? 0),
    queryFn: passwordlessApi.fetchStatus,
    enabled: userId !== null,
    staleTime: 0,
    refetchInterval: (query) =>
      polling && !query.state.data?.registered
        ? PASSWORDLESS_POLL_INTERVAL_MS
        : false,
  })
}

/** 앱 승인 로그인 등록 (QR 받기). 이미 등록된 회원이면 등록 여부를 다시 불러온다 */
export function useRegisterPasswordless() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: passwordlessApi.createRegistration,
    retry: false,
    onError: (error) => {
      if (isErrorCode(error, AUTH_ERROR.PASSWORDLESS_ALREADY_REGISTERED))
        void queryClient.invalidateQueries({ queryKey: authKeys.all })
    },
  })
}

/**
 * QR 등록 완료 처리. 서버가 비밀번호를 랜덤값으로 바꾸고 모든 세션을 끊으므로,
 * 화면의 로그인 상태도 정리해 앱 승인 로그인으로 다시 로그인하게 한다.
 */
export function useCompletePasswordless() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: passwordlessApi.completeRegistration,
    retry: false,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authKeys.all })
      clearLoginSession(
        'Passwordless 로그인이 등록되었어요. 이제 Passwordless 로그인으로 다시 로그인해 주세요.',
      )
    },
  })
}

export type PasswordlessWithdrawalFlow =
  | { step: 'idle' }
  | { step: 'requesting' }
  | {
      step: 'waiting'
      withdrawalToken: string
      servicePassword: string
      expiresAt: number
    }
  | { step: 'approved'; withdrawalToken: string }
  | { step: 'ended'; reason: 'CANCELLED' | 'EXPIRED' }
  | { step: 'failed'; error: unknown }

/**
 * 앱 승인 로그인 해지: 앱 승인으로 본인 재확인 → 결과 폴링 → 새 비밀번호와 함께 해지 확정.
 * 확정되면 서버가 모든 세션을 끊으므로 화면의 로그인 상태도 정리한다.
 */
export function usePasswordlessWithdrawal() {
  const queryClient = useQueryClient()
  const [flow, setFlow] = useState<PasswordlessWithdrawalFlow>({
    step: 'idle',
  })
  const waitingToken = flow.step === 'waiting' ? flow.withdrawalToken : null

  useEffect(() => {
    if (!waitingToken) return
    let stopped = false
    let timer = 0

    async function poll(withdrawalToken: string) {
      try {
        const status =
          await passwordlessApi.fetchWithdrawalResult(withdrawalToken)
        if (stopped) return
        if (status === 'PENDING') {
          timer = window.setTimeout(
            () => void poll(withdrawalToken),
            PASSWORDLESS_POLL_INTERVAL_MS,
          )
          return
        }
        if (status === 'APPROVED') {
          setFlow({ step: 'approved', withdrawalToken })
          return
        }
        setFlow({
          step: 'ended',
          reason: status === 'CANCELLED' ? 'CANCELLED' : 'EXPIRED',
        })
      } catch (error) {
        if (stopped) return
        if (isErrorCode(error, AUTH_ERROR.PASSWORDLESS_LOGIN_INVALID)) {
          setFlow({ step: 'ended', reason: 'EXPIRED' })
          return
        }
        setFlow({ step: 'failed', error })
      }
    }

    timer = window.setTimeout(
      () => void poll(waitingToken),
      PASSWORDLESS_POLL_INTERVAL_MS,
    )
    return () => {
      stopped = true
      window.clearTimeout(timer)
    }
  }, [waitingToken])

  const confirm = useMutation({
    mutationFn: passwordlessApi.confirmWithdrawal,
    retry: false,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authKeys.all })
      clearLoginSession(
        'Passwordless 로그인을 해지했어요. 새 비밀번호로 다시 로그인해 주세요.',
      )
    },
  })

  async function start() {
    if (flow.step === 'requesting' || flow.step === 'waiting') return
    confirm.reset()
    setFlow({ step: 'requesting' })
    try {
      const response = await passwordlessApi.createWithdrawalRequest()
      setFlow({
        step: 'waiting',
        withdrawalToken: response.loginToken,
        servicePassword: response.servicePassword,
        expiresAt: Date.now() + response.term * 1000,
      })
    } catch (error) {
      setFlow({ step: 'failed', error })
    }
  }

  function reset() {
    confirm.reset()
    setFlow({ step: 'idle' })
  }

  return { flow, start, reset, confirm }
}

export type PasswordlessLoginFlow =
  | { step: 'idle' }
  | { step: 'requesting' }
  | {
      step: 'waiting'
      loginToken: string
      servicePassword: string
      expiresAt: number
    }
  | { step: 'ended'; reason: 'CANCELLED' | 'EXPIRED' }
  | { step: 'failed'; error: unknown }

/**
 * 앱 승인 로그인 흐름: 승인 요청 → 결과 폴링 → APPROVED면 로그인 상태를 만든다.
 * 결과 확인(result)은 승인 결과를 한 번만 쓰는 POST라 캐시 대상이 아니어서, 폴링은 useQuery 대신 직접 돈다.
 * 대기 중에 취소하거나 화면을 떠나면 서버에도 취소를 보낸다.
 */
export function usePasswordlessLogin() {
  const [flow, setFlow] = useState<PasswordlessLoginFlow>({ step: 'idle' })
  const waitingToken = flow.step === 'waiting' ? flow.loginToken : null

  useEffect(() => {
    if (!waitingToken) return
    let stopped = false
    // 서버가 최종 결과(승인·취소·시간초과)를 준 요청은 정리할 때 취소를 보내지 않는다
    let settled = false
    let timer = 0

    async function poll(loginToken: string) {
      try {
        const result = await passwordlessApi.fetchLoginResult(loginToken)
        if (stopped) return
        if (result.status === 'PENDING') {
          timer = window.setTimeout(
            () => void poll(loginToken),
            PASSWORDLESS_POLL_INTERVAL_MS,
          )
          return
        }
        settled = true
        if (result.status === 'APPROVED' && result.accessToken) {
          // 로그인 상태가 만들어지면 LoginPage가 원래 가려던 화면으로 보낸다
          await signInWithAccessToken(result.accessToken)
          return
        }
        setFlow({
          step: 'ended',
          reason: result.status === 'CANCELLED' ? 'CANCELLED' : 'EXPIRED',
        })
      } catch (error) {
        if (stopped) return
        if (isErrorCode(error, AUTH_ERROR.PASSWORDLESS_LOGIN_INVALID)) {
          settled = true
          setFlow({ step: 'ended', reason: 'EXPIRED' })
          return
        }
        setFlow({ step: 'failed', error })
      }
    }

    timer = window.setTimeout(
      () => void poll(waitingToken),
      PASSWORDLESS_POLL_INTERVAL_MS,
    )
    return () => {
      stopped = true
      window.clearTimeout(timer)
      if (!settled)
        void passwordlessApi.deleteLoginRequest(waitingToken).catch(() => {
          // 이미 만료된 요청이면 서버에서 실패해도 화면에는 영향이 없다
        })
    }
  }, [waitingToken])

  async function start(request: PasswordlessLoginRequest) {
    if (flow.step === 'requesting' || flow.step === 'waiting') return
    setFlow({ step: 'requesting' })
    try {
      await restoreLogin()
      const response = await passwordlessApi.createLoginRequest(request)
      setFlow({
        step: 'waiting',
        loginToken: response.loginToken,
        servicePassword: response.servicePassword,
        expiresAt: Date.now() + response.term * 1000,
      })
    } catch (error) {
      setFlow({ step: 'failed', error })
    }
  }

  // 대기 중이면 폴링 정리(cleanup)에서 서버 취소까지 보낸다
  function reset() {
    setFlow({ step: 'idle' })
  }

  return { flow, start, reset }
}
