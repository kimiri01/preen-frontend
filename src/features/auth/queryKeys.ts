/**
 * 인증 기능의 TanStack Query 키. 등록 여부는 회원마다 다르므로 회원 번호를 키에 넣는다.
 */
export const authKeys = {
  all: ['auth'] as const,

  /** 패스워드리스 등록 여부 (GET /api/auth/passwordless) */
  passwordlessStatus: (userId: number) =>
    [...authKeys.all, 'passwordless', 'status', userId] as const,
}
