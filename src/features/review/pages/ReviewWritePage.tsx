import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { QueryPage } from '@/common/components/QueryPage'
import { NotFoundView } from '@/common/components/Screens'
import { EmptyState, LoadingBlock } from '@/common/components/StatusViews'
import { getErrorMessage } from '@/common/http'
import { formatFullDate } from '@/common/utils/format'
import {
  MusicSearchPicker,
  TrackThumb,
} from '@/features/review/components/MusicSearchPicker'
import {
  StarRating,
  StarRatingInput,
} from '@/features/review/components/StarRating'
import { SpotifyTrackEmbed } from '@/features/review/components/SpotifyTrackEmbed'
import { reviewErrorMessages } from '@/features/review/errorMessages'
import {
  useCreateReview,
  useMyReview,
  useReviewTargetReservation,
} from '@/features/review/hooks/useReviews'
import type {
  MusicTrackResponse,
  ReservationResponse,
  ReviewResponse,
} from '@/features/review/types'
import { isReviewableReservation } from '@/features/review/utils/reviewRules'
import '@/features/review/review.css'

const reviewFrame = (content: ReactNode) => (
  <main className="review-write">{content}</main>
)

/** 음악 리뷰 작성 (/reservations/:id/review). 이용을 마친 내 예약에 곡 1개와 별점을 남긴다. */
export function ReviewWritePage() {
  const params = useParams()
  const id = Number(params.id)
  const valid = Number.isInteger(id) && id > 0
  const query = useReviewTargetReservation(valid ? id : undefined)

  // 주소 id 오류는 QueryPage 전에 거른다. (비활성 query는 계속 로딩 상태)
  if (!valid) return <NotFoundView />

  return (
    <QueryPage
      query={query}
      errorMessages={reviewErrorMessages}
      frame={reviewFrame}
      notFound={
        <EmptyState
          title="예약을 찾을 수 없습니다"
          action={
            <Link className="btn" to="/me/reservations">
              내 예약 목록
            </Link>
          }
        />
      }
    >
      {(reservation) => <ReviewWrite reservation={reservation} />}
    </QueryPage>
  )
}

function ReviewWrite({ reservation }: { reservation: ReservationResponse }) {
  const [rating, setRating] = useState(0)
  const [track, setTrack] = useState<MusicTrackResponse | null>(null)
  const [formError, setFormError] = useState('')
  const [created, setCreated] = useState<ReviewResponse | null>(null)
  const createReview = useCreateReview()
  const isReviewable = isReviewableReservation(reservation)
  // 이미 리뷰를 남긴 예약이면 폼 대신 남긴 리뷰를 보여 준다
  const myReview = useMyReview(reservation.reservationNo, isReviewable)
  const detailPath = `/me/reservations/${reservation.id}`

  const header = (
    <header className="review-write-header">
      <h2>머문 순간을, 한 곡으로.</h2>
      <p className="muted">
        {reservation.accommodationName} · {reservation.roomName}
        <br />
        {formatFullDate(reservation.checkIn)} —{' '}
        {formatFullDate(reservation.checkOut)}
      </p>
    </header>
  )

  const doneReview = created ?? myReview.data
  if (doneReview) {
    return reviewFrame(
      <>
        {header}
        <section className="review-done" aria-labelledby="review-done-title">
          <h3 id="review-done-title">
            {created ? '리뷰를 남겼어요' : '이미 이 예약에 리뷰를 남겼어요'}
          </h3>
          <StarRating rating={doneReview.rating} showScore />
          <SpotifyTrackEmbed
            trackId={doneReview.spotifyTrackId}
            title="내가 고른 곡"
          />
          <div className="review-actions">
            <Link className="btn" to={detailPath}>
              예약 상세로
            </Link>
            <Link
              className="btn review-btn-primary"
              to={`/accommodations/${doneReview.accommodationId}`}
            >
              숙소 리뷰 보기
            </Link>
          </div>
        </section>
      </>,
    )
  }

  if (!isReviewable) {
    const isCancelled = reservation.status === 'CANCELLED'
    return reviewFrame(
      <>
        {header}
        <EmptyState
          title={
            isCancelled
              ? '취소된 예약에는 리뷰를 남길 수 없어요'
              : '이용을 마친 뒤에 리뷰를 남길 수 있어요'
          }
          description={
            isCancelled
              ? undefined
              : `체크아웃 시각이 지나 이용 완료로 바뀌면 리뷰를 남길 수 있습니다. (체크아웃 ${formatFullDate(reservation.checkOut)})`
          }
          action={
            <Link className="btn" to={detailPath}>
              예약 상세로
            </Link>
          }
        />
      </>,
    )
  }

  if (myReview.isPending) {
    return reviewFrame(
      <>
        {header}
        <LoadingBlock label="리뷰를 남겼는지 확인하는 중입니다" />
      </>,
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (rating === 0 || !track) {
      setFormError(
        rating === 0 ? '별점을 골라 주세요.' : '리뷰에 남길 곡을 골라 주세요.',
      )
      return
    }
    setFormError('')
    createReview.mutate(
      {
        reservationNo: reservation.reservationNo,
        accommodationId: reservation.accommodationId,
        body: { rating, spotifyTrackId: track.trackId },
      },
      {
        onSuccess: (review) => setCreated(review),
        onError: (error) =>
          setFormError(getErrorMessage(error, reviewErrorMessages)),
      },
    )
  }

  return reviewFrame(
    <>
      {header}
      <form className="review-form" onSubmit={handleSubmit} noValidate>
        <StarRatingInput value={rating} onChange={setRating} />

        <div className="review-form-music">
          <MusicSearchPicker selected={track} onSelect={setTrack} />
          {track && (
            <div className="review-selected" aria-live="polite">
              <small>고른 곡</small>
              <div className="review-selected-track">
                <TrackThumb track={track} />
                <span className="review-track-text">
                  <strong>{track.title}</strong>
                  <small>{track.artist}</small>
                </span>
              </div>
              <SpotifyTrackEmbed
                trackId={track.trackId}
                title={`${track.title} 미리 듣기`}
              />
            </div>
          )}
        </div>

        <p className="review-note">
          예약 1건당 한 곡과 별점만 남길 수 있고, 남긴 뒤에는 바꿀 수 없어요.
          텍스트 리뷰는 작성하지 않습니다.
        </p>

        {formError && (
          <p className="review-error" role="alert">
            {formError}
          </p>
        )}

        <div className="review-actions">
          <Link className="btn" to={detailPath}>
            취소
          </Link>
          <button
            type="submit"
            className="btn review-btn-primary"
            disabled={createReview.isPending}
          >
            {createReview.isPending ? '등록 중…' : '리뷰 남기기'}
          </button>
        </div>
      </form>
    </>,
  )
}
