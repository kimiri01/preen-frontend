import { useState } from 'react'
import { AsyncView, EmptyState } from '@/common/components/StatusViews'
import { reviewErrorMessages } from '@/features/review/errorMessages'
import { useMusicSearch } from '@/features/review/hooks/useReviews'
import type { MusicTrackResponse } from '@/features/review/types'

const MAX_QUERY_LENGTH = 100

/** 곡·가수 이름으로 검색해서 리뷰에 붙일 곡 1개를 고른다. */
export function MusicSearchPicker({
  selected,
  onSelect,
}: {
  selected: MusicTrackResponse | null
  onSelect: (track: MusicTrackResponse) => void
}) {
  const [input, setInput] = useState('')
  const { term, query } = useMusicSearch(input)
  const tracks = query.data ?? []

  return (
    <div className="review-music-search">
      <label htmlFor="review-music-query">곡 검색</label>
      <input
        id="review-music-query"
        type="search"
        value={input}
        maxLength={MAX_QUERY_LENGTH}
        placeholder="곡 이름이나 가수 이름 (예: 아이유 밤편지)"
        autoComplete="off"
        onChange={(event) => setInput(event.target.value)}
      />

      {term === '' ? (
        <small>머문 순간에 어울리는 곡을 검색해 보세요.</small>
      ) : (
        <AsyncView
          isPending={query.isPending}
          isError={query.isError}
          error={query.error}
          errorMessages={reviewErrorMessages}
          onRetry={() => void query.refetch()}
          loadingLabel="곡을 찾는 중입니다"
          isEmpty={tracks.length === 0}
          empty={
            <EmptyState
              title="검색 결과가 없습니다"
              description="곡 이름이나 가수 이름을 다르게 입력해 보세요."
            />
          }
        >
          <ul
            className="review-track-list"
            aria-label={`"${term}" 검색 결과`}
            aria-busy={query.isFetching}
          >
            {tracks.map((track) => {
              const isSelected = selected?.trackId === track.trackId
              return (
                <li key={track.trackId}>
                  <button
                    type="button"
                    className="review-track-option"
                    aria-pressed={isSelected}
                    onClick={() => onSelect(track)}
                  >
                    <TrackThumb track={track} />
                    <span className="review-track-text">
                      <strong>{track.title}</strong>
                      <small>{track.artist}</small>
                    </span>
                    <span className="review-track-pick">
                      {isSelected ? '선택됨' : '선택'}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </AsyncView>
      )}
    </div>
  )
}

/** 앨범 사진. 없으면 음표 아이콘을 보여 준다. */
export function TrackThumb({ track }: { track: MusicTrackResponse }) {
  if (!track.albumImageUrl) {
    return (
      <span className="review-track-thumb review-track-thumb-empty">
        <span aria-hidden="true">♪</span>
      </span>
    )
  }
  return (
    <img
      className="review-track-thumb"
      src={track.albumImageUrl}
      alt=""
      width={48}
      height={48}
      loading="lazy"
    />
  )
}
