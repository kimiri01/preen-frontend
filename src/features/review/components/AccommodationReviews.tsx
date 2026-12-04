import { useState } from 'react'
import { Pagination } from '@/common/components/Pagination'
import { AsyncView, EmptyState } from '@/common/components/StatusViews'
import { StarRating } from '@/features/review/components/StarRating'
import { SpotifyTrackEmbed } from '@/features/review/components/SpotifyTrackEmbed'
import { reviewErrorMessages } from '@/features/review/errorMessages'
import { useAccommodationReviews } from '@/features/review/hooks/useReviews'
import type { ReviewItemResponse, ReviewSort } from '@/features/review/types'
import {
  formatReviewDate,
  formatStayDate,
} from '@/features/review/utils/reviewRules'
import '@/features/review/review.css'

const RATING_FILTERS = [5, 4, 3, 2, 1]

const SORT_OPTIONS: { value: ReviewSort; label: string }[] = [
  { value: 'LATEST', label: '최신순' },
  { value: 'RATING_DESC', label: '별점 높은 순' },
  { value: 'RATING_ASC', label: '별점 낮은 순' },
]

/**
 * 숙소 상세의 음악 리뷰 목록 (리뷰 수, 별점 필터, 정렬, 리뷰 카드, 페이지).
 * 숙소가 바뀌면 처음 상태로 보이도록 쓰는 쪽에서 key={accommodationId}를 준다.
 */
export function AccommodationReviews({
  accommodationId,
}: {
  accommodationId: number
}) {
  const [page, setPage] = useState(1)
  const [rating, setRating] = useState<number | null>(null)
  const [sort, setSort] = useState<ReviewSort>('LATEST')
  const query = useAccommodationReviews(accommodationId, { page, rating, sort })
  const data = query.data

  // 필터·정렬을 바꾸면 1페이지부터 본다
  const changeRating = (next: number | null) => {
    setRating(next)
    setPage(1)
  }
  const changeSort = (next: ReviewSort) => {
    setSort(next)
    setPage(1)
  }

  return (
    <div className="stay-reviews">
      <AsyncView
        isPending={query.isPending}
        isError={query.isError && !data}
        error={query.error}
        errorMessages={reviewErrorMessages}
        onRetry={() => void query.refetch()}
        loadingLabel="리뷰를 불러오는 중입니다"
        isEmpty={!data || data.reviewCount === 0}
        empty={
          <EmptyState
            title="아직 남겨진 음악 리뷰가 없어요"
            description="이 숙소에 머문 손님이 고른 한 곡과 별점이 여기에 모여요."
          />
        }
      >
        {data && (
          <>
            <p className="stay-reviews-desc">
              음악 리뷰 {data.reviewCount.toLocaleString()}개 · 한 곡과 별점으로
              남기는 머무름입니다. 텍스트 리뷰는 작성하지 않습니다.
            </p>

            <div className="stay-reviews-toolbar">
              <div
                className="stay-reviews-filters"
                role="group"
                aria-label="별점 필터"
              >
                <button
                  type="button"
                  className="stay-reviews-chip"
                  aria-pressed={rating === null}
                  onClick={() => changeRating(null)}
                >
                  전체
                </button>
                {RATING_FILTERS.map((score) => (
                  <button
                    key={score}
                    type="button"
                    className="stay-reviews-chip"
                    aria-pressed={rating === score}
                    onClick={() => changeRating(score)}
                  >
                    {score}점
                  </button>
                ))}
              </div>
              <label className="stay-reviews-sort">
                <span>정렬</span>
                <select
                  value={sort}
                  onChange={(event) =>
                    changeSort(event.target.value as ReviewSort)
                  }
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {data.reviews.content.length === 0 ? (
              <div className="stay-reviews-empty" role="status">
                해당 별점의 리뷰가 없습니다.
              </div>
            ) : (
              <ul className="stay-reviews-list" aria-busy={query.isFetching}>
                {data.reviews.content.map((review) => (
                  <li key={review.id} className="stay-review">
                    <div className="stay-review-meta">
                      <small>
                        {review.reviewerName} · {reviewDateText(review)}
                      </small>
                      <StarRating rating={review.rating} showScore />
                    </div>
                    <SpotifyTrackEmbed
                      trackId={review.spotifyTrackId}
                      title={`${review.reviewerName}님이 고른 곡`}
                    />
                  </li>
                ))}
              </ul>
            )}

            <Pagination
              page={page}
              totalPages={data.reviews.totalPages}
              onChange={setPage}
            />
          </>
        )}
      </AsyncView>

      <div className="stay-reviews-guide">
        <strong>나의 음악 리뷰는 예약 상세에서 등록해요</strong>
        <p>
          로그인한 본인의 이용 완료 예약에 한해, 예약당 한 곡을 등록할 수
          있습니다.
        </p>
      </div>
    </div>
  )
}

/** 이용 완료 날짜가 있으면 "2026.10.18 이용 완료", 없으면 작성일을 보여 준다. */
function reviewDateText(review: ReviewItemResponse): string {
  return review.checkOut
    ? `${formatStayDate(review.checkOut)} 이용 완료`
    : `${formatReviewDate(review.createdAt)} 작성`
}
