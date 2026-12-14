export interface EmailChallenge {
  verificationId: number
  expiresAt: string
  resendAfterSeconds: number
}

export interface EmailProof {
  signupToken: string
  expiresAt: string
}

export interface VerifyEmailRequest {
  email: string
  verificationId: number
  code: string
}

export interface SignupRequest {
  email: string
  signupToken: string
  name: string
  birthDate: string
  password: string
  passwordConfirmation: string
  termsAgreed: boolean
  privacyAgreed: boolean
  marketingAgreed: boolean
  termsVersion: string
}

export interface SignupResponse {
  userId: number
  role: 'GUEST' | 'HOST' | 'ADMIN'
  status: string
}

export interface LoginRequest {
  email: string
  password: string
  rememberMe: boolean
}

export interface AccessTokenResponse {
  accessToken: string
}

export interface CurrentMember {
  userId: number
  name: string
  role: 'GUEST' | 'HOST' | 'ADMIN'
}

/** 패스워드리스(앱 승인 로그인) 등록 여부 (GET /api/auth/passwordless) */
export interface PasswordlessStatusResponse {
  registered: boolean
  /** QR 스캔은 됐지만 완료 처리(register/complete)가 아직이면 true. 새로고침 후 다시 들어와도 완료를 이어서 한다 */
  needsCompletion: boolean
}

/** 패스워드리스 등록 정보 (POST /api/auth/passwordless/register). qr은 Base64 이미지, terms는 유효 시간(초) */
export interface PasswordlessRegisterResponse {
  qr: string
  corpId: string
  registerKey: string
  terms: number | null
  serverUrl: string
}

export interface PasswordlessLoginRequest {
  email: string
  rememberMe: boolean
}

/** 앱 승인 로그인 요청 결과. servicePassword는 앱 화면의 번호와 맞춰 보는 번호, term은 유효 시간(초) */
export interface PasswordlessLoginResponse {
  loginToken: string
  servicePassword: string
  term: number
}

export type PasswordlessLoginStatus =
  'APPROVED' | 'PENDING' | 'CANCELLED' | 'EXPIRED'

/** 앱 승인 결과. APPROVED일 때만 accessToken이 들어 있다 */
export interface PasswordlessLoginResultResponse {
  status: PasswordlessLoginStatus
  accessToken: string | null
}

/** 앱 승인 로그인 해지 확정: 앱 승인으로 재확인한 토큰과 해지 후 쓸 새 비밀번호 */
export interface PasswordlessWithdrawalRequest {
  withdrawalToken: string
  newPassword: string
  newPasswordConfirm: string
}
