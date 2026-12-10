import { http } from '@/common/http'
import type {
  PasswordlessLoginRequest,
  PasswordlessLoginResponse,
  PasswordlessLoginResultResponse,
  PasswordlessLoginStatus,
  PasswordlessRegisterResponse,
  PasswordlessStatusResponse,
  PasswordlessWithdrawalRequest,
} from '@/features/auth/types'

export const passwordlessApi = {
  // 등록 여부 확인·등록·해지는 로그인한 회원만 호출한다.
  fetchStatus: () =>
    http.get<PasswordlessStatusResponse>('/api/auth/passwordless', {
      auth: true,
    }),
  // 현재 비밀번호로 본인을 다시 확인하고 QR을 받는다.
  createRegistration: (currentPassword: string) =>
    http.post<PasswordlessRegisterResponse>(
      '/api/auth/passwordless/register',
      { currentPassword },
      { auth: true },
    ),
  // QR 등록이 확인되면 서버가 비밀번호를 랜덤값으로 바꾸고 모든 세션을 끊는다.
  completeRegistration: () =>
    http.post<void>('/api/auth/passwordless/register/complete', undefined, {
      auth: true,
    }),
  // 해지 전 앱 승인으로 본인 재확인 → 결과 폴링 → 새 비밀번호와 함께 해지 확정
  createWithdrawalRequest: () =>
    http.post<PasswordlessLoginResponse>(
      '/api/auth/passwordless/withdrawal/request',
      undefined,
      { auth: true },
    ),
  fetchWithdrawalResult: (withdrawalToken: string) =>
    http.post<PasswordlessLoginStatus>(
      '/api/auth/passwordless/withdrawal/result',
      { loginToken: withdrawalToken },
      { auth: true },
    ),
  confirmWithdrawal: (request: PasswordlessWithdrawalRequest) =>
    http.post<void>('/api/auth/passwordless/withdrawal/confirm', request, {
      auth: true,
    }),

  // 로그인 흐름은 refresh 쿠키를 받으므로 login과 같이 sameOrigin으로 보낸다.
  createLoginRequest: (request: PasswordlessLoginRequest) =>
    http.post<PasswordlessLoginResponse>(
      '/api/auth/passwordless/login',
      request,
      { sameOrigin: true },
    ),
  fetchLoginResult: (loginToken: string) =>
    http.post<PasswordlessLoginResultResponse>(
      '/api/auth/passwordless/login/result',
      { loginToken },
      { sameOrigin: true },
    ),
  deleteLoginRequest: (loginToken: string) =>
    http.post<void>(
      '/api/auth/passwordless/login/cancel',
      { loginToken },
      { sameOrigin: true },
    ),
}
