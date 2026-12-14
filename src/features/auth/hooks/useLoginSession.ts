import { useSyncExternalStore } from 'react'
import { authSession } from '@/common/auth/accessToken'
import { getErrorMessage, isErrorCode } from '@/common/http'
import { loginApi } from '@/features/auth/api/login'
import { AUTH_ERROR, authErrorMessages } from '@/features/auth/errorMessages'
import type { CurrentMember, LoginRequest } from '@/features/auth/types'
import { queryClient } from '@/common/query/queryClient'

type Session = {
  restoring: boolean
  member: CurrentMember | null
  notice?: string
}
let session: Session = { restoring: true, member: null }
let refreshRequest: Promise<string> | undefined
let restoration: Promise<void> | undefined
const listeners = new Set<() => void>()

// 로그인했던 회원이 로그아웃·세션 만료·탈퇴로 사라지거나 다른 회원으로 바뀌면 이전 회원의 서버 데이터 캐시를 모두 지운다
function updateSession(next: Session) {
  const memberChanged =
    session.member !== null && session.member.userId !== next.member?.userId
  if (memberChanged) queryClient.clear()
  session = next
  listeners.forEach((listener) => listener())
}

/** 헤더 아래 안내 문구가 보이는 시간 */
const NOTICE_DURATION_MS = 5000
let noticeTimer: ReturnType<typeof setTimeout> | undefined

function clearSession(notice?: string) {
  authSession.replaceToken(null)
  updateSession({ restoring: false, member: null, notice })
  // 안내 문구는 잠시 보여 준 뒤 지운다 (다시 로그인할 때까지 남아 있지 않게)
  clearTimeout(noticeTimer)
  if (notice) {
    noticeTimer = setTimeout(() => {
      if (session.notice === notice)
        updateSession({ ...session, notice: undefined })
    }, NOTICE_DURATION_MS)
  }
}

function markSessionInvalid() {
  clearSession(
    session.member
      ? '로그인 세션이 만료됐어요. 다시 로그인해 주세요.'
      : undefined,
  )
}

// 재발급 응답이 같은 로그인 세션에 속하는지만 비교한다. JWT 검증은 백엔드에서 한다.
function sessionId(token: string) {
  const payload = token.split('.')[1]
  const claims: { sid?: string } = JSON.parse(
    atob(payload.replaceAll('-', '+').replaceAll('_', '/')),
  )
  return claims.sid
}

// 여러 요청에서 토큰이 동시에 만료돼도 재발급 요청 하나를 공유한다.
function refreshAccessToken() {
  if (refreshRequest) return refreshRequest
  const startingGeneration = authSession.getVersion()
  const previousToken = authSession.getToken()
  refreshRequest = loginApi
    .refresh()
    .then(({ accessToken }) => {
      if (startingGeneration !== authSession.getVersion())
        throw new Error('로그인 상태가 바뀌었습니다.')
      if (
        previousToken &&
        sessionId(previousToken) !== sessionId(accessToken)
      ) {
        markSessionInvalid()
        throw new Error('로그인 상태가 바뀌었습니다.')
      }
      authSession.setToken(accessToken)
      return accessToken
    })
    .catch((error) => {
      if (startingGeneration === authSession.getVersion()) {
        if (isErrorCode(error, AUTH_ERROR.SESSION_INVALID)) {
          markSessionInvalid()
        } else {
          clearSession(
            session.member
              ? getErrorMessage(error, authErrorMessages)
              : undefined,
          )
        }
      }
      throw error
    })
    .finally(() => {
      refreshRequest = undefined
    })
  return refreshRequest
}

authSession.configure(refreshAccessToken, markSessionInvalid)

export function restoreLogin() {
  restoration ??= (async () => {
    const startingGeneration = authSession.getVersion()
    try {
      await refreshAccessToken()
      const member = await loginApi.me()
      if (authSession.getVersion() === startingGeneration)
        updateSession({ restoring: false, member })
    } catch {
      if (authSession.getVersion() === startingGeneration) clearSession()
    }
  })()
  return restoration
}

export async function signIn(request: LoginRequest) {
  await restoreLogin()
  const { accessToken } = await loginApi.login(request)
  authSession.replaceToken(accessToken)
  const currentGeneration = authSession.getVersion()
  try {
    const member = await loginApi.me()
    if (authSession.getVersion() === currentGeneration)
      updateSession({ restoring: false, member })
  } catch (error) {
    if (authSession.getVersion() === currentGeneration) clearSession()
    throw error
  }
}

/**
 * [kny] 서버에서 세션이 이미 끝난 경우(마이페이지 비밀번호 변경 등) 화면의 로그인 상태만 정리한다.
 * notice는 헤더 아래 안내 문구로 보인다.
 */
export function clearLoginSession(notice?: string) {
  clearSession(notice)
}

/** 앱 승인 로그인(패스워드리스)으로 받은 Access Token으로 로그인 상태를 만든다. */
export async function signInWithAccessToken(accessToken: string) {
  await restoreLogin()
  authSession.replaceToken(accessToken)
  const currentGeneration = authSession.getVersion()
  try {
    const member = await loginApi.me()
    if (authSession.getVersion() === currentGeneration)
      updateSession({ restoring: false, member })
  } catch (error) {
    if (authSession.getVersion() === currentGeneration) clearSession()
    throw error
  }
}

export async function signOut() {
  await loginApi.logout()
  clearSession()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useLoginSession() {
  return useSyncExternalStore(subscribe, () => session)
}

export async function applyNewToken(accessToken: string) {
  authSession.setToken(accessToken)
  const startingGeneration = authSession.getVersion()
  const member = await loginApi.me()
  if (authSession.getVersion() === startingGeneration)
    updateSession({ restoring: false, member })
}
