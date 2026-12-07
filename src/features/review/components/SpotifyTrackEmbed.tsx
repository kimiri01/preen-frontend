import { spotifyEmbedUrl } from '@/features/review/utils/reviewRules'

/**
 * Spotify 곡 재생 카드. 리뷰에는 트랙 ID만 저장되므로 곡 이름·가수·앨범 사진은 이 카드가 보여 준다.
 * 화면에 들어올 때만 불러오도록 lazy로 둔다. (리뷰 목록에 여러 개가 있을 수 있어서)
 */
export function SpotifyTrackEmbed({
  trackId,
  title = 'Spotify 곡 재생',
}: {
  trackId: string
  title?: string
}) {
  return (
    <iframe
      className="review-spotify-embed"
      src={spotifyEmbedUrl(trackId)}
      title={title}
      height={80}
      loading="lazy"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
    />
  )
}
