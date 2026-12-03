import { useCallback, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import type { FavoriteBinding } from '@/features/accommodation/public'
import { useLoginSession } from '@/features/auth/public'
import {
  createFavorite,
  deleteFavorite,
  fetchMyFavoriteIds,
  fetchMyFavorites,
} from '@/features/favorite/api/favoriteApi'
import { favoriteKeys } from '@/features/favorite/queryKeys'

const NO_IDS: number[] = []

/** 로그인 회원이 찜한 숙소 ID 목록. 비로그인이면 요청하지 않고 빈 목록입니다. */
export function useMyFavoriteIds() {
  const { member } = useLoginSession()
  const userId = member?.userId ?? null
  return useQuery({
    queryKey: favoriteKeys.ids(userId ?? 0),
    queryFn: fetchMyFavoriteIds,
    enabled: userId !== null,
  })
}

/** 로그인 회원이 찜한 숙소 카드 목록 (마이페이지 "찜한 숙소" 화면) */
export function useMyFavorites() {
  const { member } = useLoginSession()
  const userId = member?.userId ?? null
  return useQuery({
    queryKey: favoriteKeys.list(userId ?? 0),
    queryFn: fetchMyFavorites,
    enabled: userId !== null,
    staleTime: 0,
  })
}

type ToggleVariables = { accommodationId: number; nextFavorite: boolean }

/**
 * 찜하기·해제. 하트가 바로 바뀌도록 서버 응답 전에 화면의 찜 ID 목록을 먼저 바꾸고,
 * 실패하면 원래대로 되돌립니다. 끝나면 찜 캐시 전체(ID 목록·카드 목록)를 다시 불러옵니다.
 */
function useToggleFavoriteMutation(userId: number | null) {
  const queryClient = useQueryClient()
  const idsKey = favoriteKeys.ids(userId ?? 0)

  return useMutation({
    mutationFn: ({ accommodationId, nextFavorite }: ToggleVariables) =>
      nextFavorite
        ? createFavorite(accommodationId)
        : deleteFavorite(accommodationId),
    retry: false,
    onMutate: async ({ accommodationId, nextFavorite }) => {
      await queryClient.cancelQueries({ queryKey: idsKey })
      const previous = queryClient.getQueryData<number[]>(idsKey)
      queryClient.setQueryData<number[]>(idsKey, (ids = []) =>
        nextFavorite
          ? [accommodationId, ...ids.filter((id) => id !== accommodationId)]
          : ids.filter((id) => id !== accommodationId),
      )
      return { previous }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(idsKey, context.previous)
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: favoriteKeys.all }),
  })
}

/**
 * 숙소 카드의 하트에 넘겨줄 찜 상태와 토글 함수 (FavoriteBinding)
 * - 로그인 회원: 서버에 찜하기·해제
 * - 비로그인: 로그인 화면으로 보내고, 로그인하면 보던 화면으로 돌아옵니다.
 * - 로그인 상태를 확인하는 중(새로고침 직후)에는 아무것도 하지 않습니다.
 */
export function useFavoriteBindingValue(): FavoriteBinding {
  const { member, restoring } = useLoginSession()
  const userId = member?.userId ?? null
  const navigate = useNavigate()
  const location = useLocation()
  const idsQuery = useMyFavoriteIds()
  const ids = userId !== null ? (idsQuery.data ?? NO_IDS) : NO_IDS
  const favoriteIds = useMemo(() => new Set(ids), [ids])
  const { mutate, isPending, variables } = useToggleFavoriteMutation(userId)

  const isFavorite = useCallback(
    (accommodationId: number) => favoriteIds.has(accommodationId),
    [favoriteIds],
  )

  const toggle = useCallback(
    (accommodationId: number) => {
      if (restoring) return
      if (userId === null) {
        void navigate('/login', { state: { from: location } })
        return
      }
      // 같은 숙소의 요청이 끝나기 전에 또 누르면 무시합니다. (빠르게 여러 번 눌러 순서가 꼬이는 것 방지)
      const isSameRequestRunning =
        isPending && variables?.accommodationId === accommodationId
      if (isSameRequestRunning) return
      mutate({
        accommodationId,
        nextFavorite: !favoriteIds.has(accommodationId),
      })
    },
    [
      restoring,
      userId,
      navigate,
      location,
      isPending,
      variables,
      mutate,
      favoriteIds,
    ],
  )

  return useMemo(() => ({ isFavorite, toggle }), [isFavorite, toggle])
}
