/**
 * 찜 기능의 TanStack Query 키(이름표)를 한 곳에서 만듭니다.
 * - 모든 키는 'favorite'로 시작해서, favoriteKeys.all 하나로 찜 캐시를 한 번에 새로고침할 수 있습니다.
 *   (예: 찜하기·해제 후 queryClient.invalidateQueries({ queryKey: favoriteKeys.all }))
 * - 회원마다 결과가 달라서 회원 번호(userId)를 키에 넣습니다. 다른 회원으로 로그인하면 다른 키가 됩니다.
 */
export const favoriteKeys = {
  all: ['favorite'] as const,

  /** 내가 찜한 숙소 ID 목록 (GET /api/me/favorites/ids). 숙소 카드의 하트 표시용 */
  ids: (userId: number) => [...favoriteKeys.all, 'ids', userId] as const,
  /** 내가 찜한 숙소 카드 목록 (GET /api/me/favorites). 마이페이지 "찜한 숙소" 화면용 */
  list: (userId: number) => [...favoriteKeys.all, 'list', userId] as const,
}
