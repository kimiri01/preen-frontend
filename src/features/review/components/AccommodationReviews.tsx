import { useState } from 'react'
import { Pagination } from '@/common/components/Pagination'
import { AsyncView, EmptyState } from '@/common/components/StatusViews'
import { StarRating } from '@/features/review/components/StarRating'
import { SpotifyTrackEmbed } from '@/features/review/components/SpotifyTrackEmbed'
import { reviewErrorMessages } from '@/features/review/errorMessages'
import { useAccommodationReviews } from '@/features/review/hooks/useReviews'
import { formatReviewDate } from '@/features/review/utils/reviewRules'
import '@/features/review/review.css'

/**
 * 숙소 상세의 음악 리뷰 목록 (평균 별점, 리뷰 수, 최신순 페이지).
 * 숙소가 바뀌면 1페이지부터 보이도록 쓰는 쪽에서 key={accommodationId}를 준다.
 */
export function AccommodationReviews({
  accommodationId,
}: {
  accommodationId: number
}) {
  const [page, setPage] = useState(1)
  const query = useAccommodationReviews(accommodationId, page)
  const data = query.data

  return (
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
        <div className="stay-reviews">
          <div className="stay-reviews-summary">
            <strong className="stay-reviews-average">
              {data.averageRating.toFixed(1)}
            </strong>
            <StarRating rating={Math.round(data.averageRating)} />
            <small>리뷰 {data.reviewCount.toLocaleString()}개</small>
          </div>

          <ul className="stay-reviews-list" aria-busy={query.isFetching}>
            {data.reviews.content.map((review) => (
              <li key={review.id} className="stay-review">
                <div className="stay-review-meta">
                  <StarRating rating={review.rating} showScore />
                  <small>
                    {review.reviewerName} · {formatReviewDate(review.createdAt)}
                  </small>
                </div>
                <SpotifyTrackEmbed
                  trackId={review.spotifyTrackId}
                  title={`${review.reviewerName}님이 고른 곡`}
                />
              </li>
            ))}
          </ul>

          <Pagination
            page={page}
            totalPages={data.reviews.totalPages}
            onChange={setPage}
          />
        </div>
      )}
    </AsyncView>
  )
}
