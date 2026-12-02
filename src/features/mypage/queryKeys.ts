/**
 * 마이페이지 기능의 TanStack Query 키(이름표)를 한 곳에서 만듭니다.
 * - 모든 키는 'mypage'로 시작해서, myPageKeys.all 하나로 마이페이지 캐시를 한 번에 정리할 수 있습니다.
 *   (예: 비밀번호 변경 후 queryClient.removeQueries({ queryKey: myPageKeys.all }))
 * - 회원마다 결과가 달라서 회원 번호(userId)를 키에 넣습니다. 다른 회원으로 로그인하면 다른 키가 되어,
 *   이전 회원의 이름·예약 수가 잠깐 보이지 않습니다. (본보기: features/favorite/queryKeys.ts)
 */
export const myPageKeys = {
  all: ['mypage'] as const,

  /** 마이페이지 요약 (GET /api/me/summary) */
  summary: (userId: number) => [...myPageKeys.all, 'summary', userId] as const,
  /** 계정 관리 - 내 정보 (GET·PATCH /api/me/profile) */
  profile: (userId: number) => [...myPageKeys.all, 'profile', userId] as const,
}
