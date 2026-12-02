import { keepPreviousData, useQuery } from '@tanstack/react-query'


import type { SearchRequest } from '@/features/accommodation/types'

import { searchAccommodations } from '@/features/accommodation/api/accommodationSearchApi'

import { accommodationKeys } from '@/features/accommodation/queryKeys'

/** 키 정의는 queryKeys.ts로 옮겼습니다. 예전 import 경로도 계속 쓸 수 있게 다시 내보냅니다. */
export { accommodationKeys }


/** 조회 조건은 전부 Query Key에 넣는다. 페이지 전환 중에는 이전 결과를 유지한다. */
export function useAccommodationSearch(request: SearchRequest) {
  return useQuery({
    queryKey: accommodationKeys.list(request),
    queryFn: ({ signal }) => searchAccommodations(request, signal),

    placeholderData: keepPreviousData,
  })
}