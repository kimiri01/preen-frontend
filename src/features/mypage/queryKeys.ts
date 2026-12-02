/**
 * 마이페이지 기능의 TanStack Query 키(이름표)를 한 곳에서 만듭니다.
 * - 모든 키는 'mypage'로 시작해서, myPageKeys.all 하나로 마이페이지 캐시를 한 번에 정리할 수 있습니다.
 *   (예: 비밀번호 변경 후 queryClient.removeQueries({ queryKey: myPageKeys.all }))
 * - 본보기: features/accommodation/queryKeys.ts, features/reservation/queryKeys.ts
 */
export const myPageKeys = {
  all: ['mypage'] as const,

  /** 마이페이지 요약 (GET /api/me/summary) */
  summary: () => [...myPageKeys.all, 'summary'] as const,
  /** 계정 관리 - 내 정보 (GET·PATCH /api/me/profile) */
  profile: () => [...myPageKeys.all, 'profile'] as const,
}
