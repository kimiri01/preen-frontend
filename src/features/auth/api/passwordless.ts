import { http } from '@/common/http'
import type {
  PasswordlessLoginRequest,
  PasswordlessLoginResponse,
  PasswordlessLoginResultResponse,
  PasswordlessRegisterResponse,
  PasswordlessStatusResponse,
} from '@/features/auth/types'

export const passwordlessApi = {
  // 등록 여부 확인·등록·해지는 로그인한 회원만 호출한다.
  fetchStatus: () =>
    http.get<PasswordlessStatusResponse>('/api/auth/passwordless', {
      auth: true,
    }),
  createRegistration: () =>
    http.post<PasswordlessRegisterResponse>(
      '/api/auth/passwordless/register',
      undefined,
      { auth: true },
    ),
  deleteRegistration: () =>
    http.delete<void>('/api/auth/passwordless', { auth: true }),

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
