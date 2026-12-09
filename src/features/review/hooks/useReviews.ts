import { useEffect, useState } from 'react'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { useLoginSession } from '@/features/auth/public'
import {
  createReview,
  fetchAccommodationReviews,
  fetchMusicTracks,
  fetchMyReview,
  fetchReviewTargetReservation,
} from '@/features/review/api/reviewApi'
import { reviewKeys } from '@/features/review/queryKeys'
import type {
  AccommodationReviewFilter,
  ReviewCreateRequest,
} from '@/features/review/types'

/** 입력이 멈춘 뒤에 검색하도록 값을 늦게 바꾼다. (글자마다 Spotify를 부르지 않게) */
const MUSIC_SEARCH_DELAY_MS = 400

/** 숙소 리뷰 목록 한 페이지. 페이지·별점·정렬을 바꾸는 동안 이전 목록을 그대로 보여 준다. */
export function useAccommodationReviews(
  accommodationId: number,
  filter: AccommodationReviewFilter,
) {
  return useQuery({
    queryKey: reviewKeys.accommodation(accommodationId, filter),
    queryFn: ({ signal }) =>
      fetchAccommodationReviews(accommodationId, filter, signal),
    placeholderData: keepPreviousData,
  })
}

/** 리뷰를 쓸 예약. 로그인 회원이 확인된 뒤에 조회한다. */
export function useReviewTargetReservation(reservationId: number | undefined) {
  const { member } = useLoginSession()
  const userId = member?.userId

  return useQuery({
    queryKey: reviewKeys.reservation(reservationId ?? 0, userId),
    queryFn: ({ signal }) =>
      fetchReviewTargetReservation(reservationId as number, signal),
    enabled: reservationId !== undefined && userId !== undefined,
    staleTime: 0,
  })
}

/** 내 예약에 남긴 리뷰 (없으면 null). enabled가 false면 조회하지 않는다. */
export function useMyReview(reservationNo: string, enabled = true) {
  const { member } = useLoginSession()
  const userId = member?.userId

  return useQuery({
    queryKey: reviewKeys.mine(reservationNo, userId),
    queryFn: ({ signal }) => fetchMyReview(reservationNo, signal),
    enabled: enabled && userId !== undefined,
  })
}

/** 입력한 검색어로 곡을 찾는다. 입력이 멈추고 0.4초 뒤에 검색하고, 빈 검색어는 부르지 않는다. */
export function useMusicSearch(input: string) {
  const term = useDebouncedValue(input.trim(), MUSIC_SEARCH_DELAY_MS)
  const query = useQuery({
    queryKey: reviewKeys.music(term),
    queryFn: ({ signal }) => fetchMusicTracks(term, signal),
    enabled: term.length > 0,
    staleTime: 5 * 60_000,
    // 502(Spotify 장애)·429(요청 제한)를 바로 보여 준다
    retry: false,
    placeholderData: keepPreviousData,
  })
  return { term, query }
}

/** 리뷰 작성. 성공하면 그 숙소의 리뷰 목록과 내 리뷰를 다시 불러온다. */
export function useCreateReview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      reservationNo,
      body,
    }: {
      reservationNo: string
      accommodationId: number
      body: ReviewCreateRequest
    }) => createReview(reservationNo, body),
    retry: false,
    onSuccess: (_review, { accommodationId }) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: reviewKeys.accommodationAll(accommodationId),
        }),
        queryClient.invalidateQueries({ queryKey: reviewKeys.mineAll() }),
      ]),
  })
}

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs)
    return () => window.clearTimeout(timer)
  }, [value, delayMs])
  return debounced
}
