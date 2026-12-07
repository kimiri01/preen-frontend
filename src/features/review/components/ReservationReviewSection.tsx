import { Link } from 'react-router-dom'
import { ErrorState, LoadingBlock } from '@/common/components/StatusViews'
import { StarRating } from '@/features/review/components/StarRating'
import { SpotifyTrackEmbed } from '@/features/review/components/SpotifyTrackEmbed'
import { reviewErrorMessages } from '@/features/review/errorMessages'
import { useMyReview } from '@/features/review/hooks/useReviews'
import {
  formatReviewDate,
  isReviewableReservation,
} from '@/features/review/utils/reviewRules'
import '@/features/review/review.css'

/**
 * 예약 상세의 음악 리뷰 영역.
 * 이용 완료 예약에 아직 리뷰가 없으면 "음악 리뷰 남기기"를, 이미 남겼으면 내가 남긴 별점과 곡을 보여 준다.
 * 이용 완료가 아닌 예약에는 아무것도 보여 주지 않는다.
 */
export function ReservationReviewSection({
  reservation,
}: {
  reservation: { id: number; reservationNo: string; status: string }
}) {
  const isReviewable = isReviewableReservation(reservation)
  const query = useMyReview(reservation.reservationNo, isReviewable)

  if (!isReviewable) return null

  if (query.isPending) {
    return (
      <section className="my-review">
        <LoadingBlock label="내 리뷰를 불러오는 중입니다" />
      </section>
    )
  }

  if (query.isError) {
    return (
      <section className="my-review">
        <ErrorState
          title="내 리뷰를 불러오지 못했습니다"
          error={query.error}
          messages={reviewErrorMessages}
          onRetry={() => void query.refetch()}
        />
      </section>
    )
  }

  const review = query.data
  if (review) {
    return (
      <section
        className="my-review my-review-done"
        aria-labelledby="my-review-title"
      >
        <div className="my-review-head">
          <h3 id="my-review-title">내가 남긴 음악 리뷰</h3>
          <small>{formatReviewDate(review.createdAt)}</small>
        </div>
        <StarRating rating={review.rating} showScore />
        <SpotifyTrackEmbed
          trackId={review.spotifyTrackId}
          title="내가 고른 곡"
        />
        <p className="review-note">
          예약 1건당 한 곡과 별점만 남길 수 있어요.{' '}
          <Link to={`/accommodations/${review.accommodationId}#stay-reviews`}>
            숙소 리뷰 보기
          </Link>
        </p>
      </section>
    )
  }

  return (
    <section className="my-review" aria-labelledby="my-review-title">
      <h3 id="my-review-title">머문 순간을, 한 곡으로.</h3>
      <p className="my-review-desc">
        그날의 분위기에 어울리는 한 곡과 숙소에 대한 별점을 함께 남겨주세요.
        텍스트 리뷰는 작성하지 않습니다.
      </p>
      <Link
        className="btn review-btn-primary my-review-write"
        to={`/reservations/${reservation.id}/review`}
      >
        음악 리뷰 남기기
      </Link>
      <p className="review-note">
        예약 1건당 한 곡만 남길 수 있고, 남긴 뒤에는 바꿀 수 없어요.
      </p>
    </section>
  )
}
