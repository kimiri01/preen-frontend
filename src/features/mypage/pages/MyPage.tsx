import { Link, useSearchParams } from 'react-router-dom'
import { AsyncView } from '@/common/components/StatusViews'
import {
  getImageSrc,
  handleImageError,
  RecentlyViewedPanel,
  useAccommodationDetail,
} from '@/features/accommodation/public'
import {
  ReservationStatusBadge,
  stayText,
  useReservation,
} from '@/features/reservation/public'
import { CircleUserIcon } from '@/features/mypage/components/MyPageIcons'
import { MyPageMenu } from '@/features/mypage/components/MyPageMenu'
import { useMyPageSummary } from '@/features/mypage/hooks/useMyPageSummary'
import type { MyPageSummary } from '@/features/mypage/types'
import '@/features/mypage/mypage.css'

const ROLE_LABELS: Record<MyPageSummary['role'], string> = {
  GUEST: '일반 회원',
  HOST: '호스트 회원',
  ADMIN: '관리자',
}

export function MyPage() {
  const summary = useMyPageSummary()
  const [params] = useSearchParams()
  const showRecent = params.get('tab') === 'recent'

  return (
    <main className="mypage">
      <div className="mypage-heading">
        <div className="mypage-heading-text">
          <h2>마이페이지</h2>
          <p className="muted">
            내 예약부터 계정 관리까지, PREEN 이용 정보를 한눈에 확인하세요.
          </p>
        </div>
        {/* 호스트 회원만 숙소 관리 화면으로 가는 버튼을 본다. */}
        {summary.data?.role === 'HOST' && (
          <Link className="btn btn-small" to="/host/dashboard">
            내 숙소 관리하기
          </Link>
        )}
      </div>

      <div className="mypage-layout">
        <MyPageMenu active={showRecent ? 'recent' : undefined} />

        <section className="mypage-content">
          {showRecent ? (
            <div className="mypage-recent">
              <RecentlyViewedPanel />
              <Link className="btn btn-small" to="/me">
                마이페이지 홈으로
              </Link>
            </div>
          ) : (
            <AsyncView
              isPending={summary.isPending}
              isError={summary.isError}
              error={summary.error}
              onRetry={() => void summary.refetch()}
            >
              {summary.data && <SummaryContent summary={summary.data} />}
            </AsyncView>
          )}
        </section>
      </div>
    </main>
  )
}

function SummaryContent({ summary }: { summary: MyPageSummary }) {
  return (
    <>
      <div className="mypage-profile">
        <span className="mypage-avatar">
          <CircleUserIcon />
        </span>
        <div className="mypage-profile-text">
          <p className="mypage-greeting">{summary.name}님, 반가워요.</p>
          <small>
            {summary.email} · {ROLE_LABELS[summary.role]}
          </small>
        </div>
        <Link className="btn btn-small" to="/me/account">
          내 정보 수정
        </Link>
      </div>

      <dl className="mypage-stats">
        <div>
          <dt>다가오는 예약</dt>
          <dd>{summary.upcomingReservationCount}건</dd>
        </div>
        <div>
          <dt>찜한 숙소</dt>
          <dd>{summary.favoriteCount}곳</dd>
        </div>
        <div>
          <dt>답변 대기 문의</dt>
          <dd className="muted">준비 중</dd>
        </div>
      </dl>

      <div className="mypage-trip-header">
        <h3>다가오는 여행</h3>
        <Link className="btn btn-small" to="/me/reservations">
          예약 내역 전체 보기
        </Link>
      </div>

      {summary.nextReservationId ? (
        <NextTripCard reservationId={summary.nextReservationId} />
      ) : (
        <div className="mypage-trip-empty">
          <p>다가오는 여행이 없어요.</p>
          <Link className="btn btn-small" to="/accommodations">
            숙소 둘러보기
          </Link>
        </div>
      )}
    </>
  )
}

/**
 * 다가오는 예약 1건. 기존 예약 상세 API·컴포넌트를 그대로 사용한다.
 * 예약 상세 응답에는 숙소 사진이 없어서, 숙소 상세(accommodationKeys.detail 캐시)의 대표 사진을 쓴다.
 * 사진이 없거나 깨지면 숙소 기능의 안내 이미지로 바꾼다.
 */
function NextTripCard({ reservationId }: { reservationId: number }) {
  const query = useReservation(reservationId)
  const reservation = query.data
  const accommodation = useAccommodationDetail(
    reservation?.accommodationId ?? null,
  )

  return (
    <AsyncView
      isPending={query.isPending}
      isError={query.isError}
      error={query.error}
      onRetry={() => void query.refetch()}
    >
      {reservation && (
        <article className="mypage-trip-card">
          <img
            src={getImageSrc(accommodation.data?.imageUrls[0])}
            alt={reservation.accommodationName}
            onError={handleImageError}
          />
          <div className="mypage-trip-info">
            <ReservationStatusBadge reservation={reservation} />
            <h4>{reservation.accommodationName}</h4>
            <small>{stayText(reservation)}</small>
            <Link
              className="btn btn-primary btn-small"
              to={`/me/reservations/${reservation.id}`}
            >
              예약 상세 보기
            </Link>
          </div>
        </article>
      )}
    </AsyncView>
  )
}
