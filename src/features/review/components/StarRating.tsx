const SCORES = [1, 2, 3, 4, 5]

/** 별점 표시 (읽기 전용) */
export function StarRating({
  rating,
  showScore = false,
}: {
  rating: number
  showScore?: boolean
}) {
  return (
    <span className="review-stars" aria-label={`별점 ${rating}점`} role="img">
      {SCORES.map((score) => (
        <span
          key={score}
          aria-hidden="true"
          className={score <= rating ? 'review-star-on' : 'review-star-off'}
        >
          {score <= rating ? '★' : '☆'}
        </span>
      ))}
      {showScore && (
        <span className="review-stars-score" aria-hidden="true">
          {rating}점
        </span>
      )}
    </span>
  )
}

/** 별점 고르기 (1~5). 라디오 버튼이라 키보드 방향키로도 고를 수 있다. */
export function StarRatingInput({
  value,
  onChange,
}: {
  /** 0이면 아직 고르지 않음 */
  value: number
  onChange: (rating: number) => void
}) {
  return (
    <fieldset className="review-stars-input">
      <legend>별점</legend>
      <div className="review-stars-options">
        {SCORES.map((score) => (
          <label key={score} className="review-star-option">
            <input
              type="radio"
              name="review-rating"
              value={score}
              checked={value === score}
              onChange={() => onChange(score)}
            />
            <span
              aria-hidden="true"
              className={score <= value ? 'review-star-on' : 'review-star-off'}
            >
              {score <= value ? '★' : '☆'}
            </span>
            <span className="review-sr-only">{score}점</span>
          </label>
        ))}
        <span className="review-stars-score" aria-live="polite">
          {value > 0 ? `${value}점` : '별점을 골라 주세요'}
        </span>
      </div>
    </fieldset>
  )
}
