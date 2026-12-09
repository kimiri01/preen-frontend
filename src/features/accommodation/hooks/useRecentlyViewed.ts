import { useCallback, useSyncExternalStore } from 'react'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  fetchMyRecentAccommodations,
  fetchRecentAccommodations,
  saveMyRecentlyViewed,
} from '@/features/accommodation/api/accommodationApi'
import { accommodationKeys } from '@/features/accommodation/queryKeys'
import { useLoginSession } from '@/features/auth/public'

/*
 * [kny] 최근 본 숙소는 로그인 여부에 따라 저장 위치가 다릅니다.
 * - 로그인 회원: 서버 DB에 회원별로 저장 (POST·GET /api/me/recently-viewed). 다른 기기에서도 같은 기록이 보입니다.
 * - 비로그인: 지금처럼 이 브라우저(localStorage)에만 기록합니다.
 * 두 기록은 섞지 않습니다. (로그아웃하면 이 브라우저의 비로그인 기록이 다시 보입니다)
 */

/** 비로그인 사용자의 최근 본 숙소 ID 목록을 브라우저(localStorage)에 보관하는 키 */
const STORAGE_KEY = 'preen:recently-viewed'
const MAX_ITEMS = 10

function loadIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((value): value is number => Number.isInteger(value))
      .slice(0, MAX_ITEMS)
  } catch {
    return []
  }
}

// 화면 여러 곳(숙소 카드, 헤더 패널)이 같은 목록을 보도록 파일 한 곳에서 관리합니다.
let recentIds: number[] = loadIds()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return recentIds
}

/** 비로그인 사용자의 "방금 본 숙소"를 브라우저에 기록합니다. 가장 최근에 본 숙소가 맨 앞에 옵니다. */
function addLocalRecentlyViewed(id: number) {
  recentIds = [id, ...recentIds.filter((value) => value !== id)].slice(
    0,
    MAX_ITEMS,
  )
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recentIds))
  } catch {
    // 저장에 실패해도 무시합니다.
  }
  listeners.forEach((listener) => listener())
}

/**
 * 숙소를 "방금 본 숙소"로 기록하는 함수를 돌려줍니다.
 * 로그인 회원이면 서버에, 비로그인이면 브라우저에 기록합니다.
 * 로그인 상태를 확인하는 중(새로고침 직후)에는 어느 쪽인지 몰라서 기록하지 않습니다.
 * 확인이 끝나면 함수가 새로 만들어지므로, useEffect에서 쓰면 그때 한 번 기록됩니다.
 */
export function useAddRecentlyViewed() {
  const { restoring, member } = useLoginSession()
  const isMember = member !== null
  const queryClient = useQueryClient()
  const { mutate: saveToServer } = useMutation({
    mutationFn: saveMyRecentlyViewed,
    retry: false,
    onSuccess: () =>
      void queryClient.invalidateQueries({
        queryKey: accommodationKeys.myRecentAll(),
      }),
    // 기록에 실패해도 숙소 보기는 계속할 수 있으므로 화면에 오류를 띄우지 않습니다.
  })

  return useCallback(
    (id: number) => {
      if (restoring) return
      if (isMember) saveToServer(id)
      else addLocalRecentlyViewed(id)
    },
    [restoring, isMember, saveToServer],
  )
}

/** 비로그인 사용자의 최근 본 숙소 ID 목록 (최근에 본 순서) */
export function useRecentlyViewedIds() {
  return useSyncExternalStore(subscribe, getSnapshot)
}

/**
 * 최근 본 숙소의 상세 정보를 서버에서 불러옵니다.
 * 로그인 회원은 회원별 기록을, 비로그인은 이 브라우저의 기록을 보여 줍니다.
 */
export function useRecentlyViewedAccommodations() {
  const { restoring, member } = useLoginSession()
  const userId = member?.userId ?? null
  const isMember = userId !== null
  const ids = useRecentlyViewedIds()

  const guestQuery = useQuery({
    queryKey: accommodationKeys.recent(ids),
    queryFn: () => fetchRecentAccommodations(ids),
    enabled: !restoring && !isMember && ids.length > 0,
    placeholderData: keepPreviousData,
  })
  const memberQuery = useQuery({
    queryKey: accommodationKeys.myRecent(userId ?? 0),
    queryFn: fetchMyRecentAccommodations,
    enabled: isMember,
    staleTime: 0,
  })

  // 로그인 상태를 확인하는 동안은 "불러오는 중"으로 보여 줍니다.
  if (restoring) {
    return {
      hasRecentIds: true,
      accommodations: [],
      status: 'pending' as const,
    }
  }
  if (isMember) {
    return {
      hasRecentIds: true,
      accommodations: memberQuery.data ?? [],
      status: memberQuery.status,
    }
  }
  return {
    hasRecentIds: ids.length > 0,
    accommodations: ids.length > 0 ? (guestQuery.data ?? []) : [],
    status: guestQuery.status,
  }
}
